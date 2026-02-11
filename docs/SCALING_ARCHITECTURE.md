# LISA - Scaling Architecture Guide

## 🎯 Mục tiêu: 1,000 - 100,000+ Concurrent Users

---

## 1. Kiến trúc Hybrid: Supabase + Firebase

### Tại sao dùng cả hai?

| Service    | Điểm mạnh | Dùng cho |
|------------|-----------|----------|
| **Supabase** | PostgreSQL, RLS, Real-time subscriptions | User data, game stats, leaderboards |
| **Firebase** | Realtime DB, global CDN, push notifications | Voice room state, presence, notifications |

### Sơ đồ kiến trúc

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (React)                          │
└─────────────────────────────────────────────────────────────────┘
                    │                    │
         ┌──────────▼──────────┐  ┌──────▼──────────┐
         │   SUPABASE          │  │   FIREBASE      │
         │   (PostgreSQL)      │  │   (Realtime DB) │
         │                     │  │                 │
         │ • User profiles     │  │ • Room presence │
         │ • Speaking stats    │  │ • Who's talking │
         │ • Leaderboards      │  │ • Push notifs   │
         │ • Avatar storage    │  │ • Chat messages │
         └─────────────────────┘  └─────────────────┘
                    │                    │
                    └────────┬───────────┘
                             │
              ┌──────────────▼──────────────┐
              │      VOICE SERVICE          │
              │   (Agora / LiveKit / 100ms) │
              │                             │
              │ • Audio streaming           │
              │ • VAD processing            │
              │ • Room management           │
              └─────────────────────────────┘
```

---

## 2. Phân chia trách nhiệm

### Supabase (Primary Database)
```
✅ Dữ liệu lâu dài (persistent)
   - profiles (id, name, total_seconds, level, stage, stars)
   - speaking_logs (audit trail)
   - quests (daily/weekly challenges)
   - friendships (social graph)
   - achievements

✅ Tính toán phức tạp
   - Leaderboard rankings
   - Evolution calculations
   - Anti-cheat validation

✅ File storage
   - Avatar images
   - Audio recordings (optional)
```

### Firebase Realtime Database (Live State)
```
✅ Dữ liệu tức thời (ephemeral)
   - rooms/{roomId}/participants
   - rooms/{roomId}/speaking_status
   - users/{uid}/presence (online/offline)
   - chat/{roomId}/messages

✅ Real-time sync cực nhanh
   - Ai đang nói?
   - Ai vừa vào/ra room?
   - Tin nhắn chat
```

### Tại sao chia như vậy?

| Yêu cầu | Supabase | Firebase |
|---------|----------|----------|
| Latency | ~50-100ms | ~10-30ms |
| Consistency | Strong (ACID) | Eventual |
| Queries | SQL phức tạp | Simple paths |
| Cost at scale | Database connections | Realtime connections |

---

## 3. Database Schema (Supabase)

```sql
-- Users table with partitioning for scale
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    total_seconds BIGINT DEFAULT 0,
    level INT DEFAULT 1,
    stage INT DEFAULT 1,
    stars INT DEFAULT 0,
    avatar_mode TEXT CHECK (avatar_mode IN ('light', 'dark')),
    streak_days INT DEFAULT 0,
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for leaderboard queries
CREATE INDEX idx_profiles_level ON profiles(level DESC, total_seconds DESC);
CREATE INDEX idx_profiles_stage ON profiles(stage);

-- Speaking logs with time-based partitioning
CREATE TABLE speaking_logs (
    id BIGSERIAL,
    user_id UUID REFERENCES profiles(id),
    seconds INT NOT NULL,
    room_id TEXT,
    audio_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Create monthly partitions
CREATE TABLE speaking_logs_2026_01 PARTITION OF speaking_logs
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE speaking_logs_2026_02 PARTITION OF speaking_logs
    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
-- ... auto-create với pg_partman

-- Materialized view for leaderboard (refresh hourly)
CREATE MATERIALIZED VIEW leaderboard_top_100 AS
SELECT id, name, level, stage, stars, total_seconds,
       RANK() OVER (ORDER BY level DESC, total_seconds DESC) as rank
FROM profiles
ORDER BY level DESC, total_seconds DESC
LIMIT 100;

-- Refresh every hour
CREATE OR REPLACE FUNCTION refresh_leaderboard()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard_top_100;
END;
$$ LANGUAGE plpgsql;
```

---

## 4. Firebase Structure

```javascript
// Firebase Realtime Database structure
{
  "rooms": {
    "room_abc123": {
      "info": {
        "name": "Dragon's Peak",
        "host_id": "user_xyz",
        "created_at": 1707408000000,
        "topic": "The King's Quest"
      },
      "participants": {
        "user_123": {
          "name": "Faye",
          "level": 15,
          "is_speaking": false,
          "is_muted": true,
          "joined_at": 1707408100000
        },
        "user_456": {
          "name": "Elara",
          "level": 22,
          "is_speaking": true,
          "is_muted": false,
          "joined_at": 1707408200000
        }
      },
      "chat": {
        "msg_001": {
          "sender_id": "user_123",
          "text": "Hello everyone!",
          "timestamp": 1707408300000
        }
      }
    }
  },
  "presence": {
    "user_123": {
      "online": true,
      "last_seen": 1707408400000,
      "current_room": "room_abc123"
    }
  }
}
```

---

## 5. Scaling Strategies

### 5.1 Connection Pooling (Supabase)
```env
# Sử dụng PgBouncer mode
VITE_SUPABASE_URL=https://xxx.supabase.co
# Connection string với pooler
DATABASE_URL=postgres://user:pass@xxx.pooler.supabase.com:6543/postgres?pgbouncer=true
```

### 5.2 Caching Layer (Redis/Upstash)
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│    Redis    │────▶│  Supabase   │
│             │     │   (Cache)   │     │  (Source)   │
└─────────────┘     └─────────────┘     └─────────────┘

Cache:
- User profile: 5 minutes TTL
- Leaderboard: 10 minutes TTL
- Room list: 30 seconds TTL
```

### 5.3 Edge Functions (Supabase Edge)
```typescript
// supabase/functions/update-speaking-time/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from '@supabase/supabase-js'

serve(async (req) => {
  const { seconds, sessionToken, audioHash } = await req.json()
  
  // Rate limiting với Redis
  const isRateLimited = await checkRateLimit(sessionToken)
  if (isRateLimited) {
    return new Response('Too many requests', { status: 429 })
  }
  
  // Validate & update
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  
  const { data, error } = await supabase.rpc('update_speaking_time', {
    seconds_to_add: seconds,
    audio_hash: audioHash
  })
  
  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

### 5.4 Voice Room Sharding
```
Users 1-5000      → Voice Server Region: Singapore
Users 5001-10000  → Voice Server Region: Tokyo
Users 10001+      → Voice Server Region: Sydney

Auto-scaling với Kubernetes/Cloud Run
```

---

## 6. Cost Estimates

### Supabase Pro ($25/month base)
| Users | Database | Storage | Estimate |
|-------|----------|---------|----------|
| 1,000 | 8GB | 10GB | ~$25/mo |
| 10,000 | 30GB | 50GB | ~$100/mo |
| 100,000 | 100GB | 200GB | ~$500/mo |

### Firebase (Pay as you go)
| Users | Realtime Connections | Estimate |
|-------|---------------------|----------|
| 1,000 | 200 concurrent | ~$20/mo |
| 10,000 | 2,000 concurrent | ~$100/mo |
| 100,000 | 20,000 concurrent | ~$800/mo |

### Voice Service (Agora)
| Minutes/month | Cost |
|---------------|------|
| 10,000 | Free tier |
| 100,000 | ~$100/mo |
| 1,000,000 | ~$700/mo |

### Total Estimate
| Scale | Monthly Cost |
|-------|--------------|
| 1,000 users | ~$50-100 |
| 10,000 users | ~$300-500 |
| 100,000 users | ~$2,000-3,000 |

---

## 7. Performance Optimizations

### 7.1 Client-side
```typescript
// Lazy loading components
const SpeakingRoom = lazy(() => import('./pages/SpeakingRoomPage'))

// Memoize expensive calculations
const userStats = useMemo(() => calculateStats(user), [user.totalSeconds])

// Debounce speaking time updates
const debouncedUpdate = useDebouncedCallback(
  (seconds) => updateSpeakingTime(seconds),
  30000 // Every 30 seconds
)
```

### 7.2 Database
```sql
-- Batch inserts for speaking logs
INSERT INTO speaking_logs (user_id, seconds, room_id)
VALUES 
  ('user1', 30, 'room1'),
  ('user2', 30, 'room1'),
  ('user3', 30, 'room1');

-- Use prepared statements
PREPARE update_time AS
UPDATE profiles SET total_seconds = total_seconds + $1 WHERE id = $2;
EXECUTE update_time(30, 'user_123');
```

### 7.3 CDN for Assets
```
Avatar images → Supabase Storage + CDN
Static assets → Vercel/Cloudflare CDN
```

---

## 8. Monitoring & Alerts

### Tools
- **Supabase Dashboard**: Database metrics, API usage
- **Firebase Console**: Realtime DB usage, crash reports
- **Sentry**: Error tracking
- **Grafana + Prometheus**: Custom metrics

### Key Metrics
```
- Active connections (target: < 80% of limit)
- API response time (target: < 200ms p95)
- Database query time (target: < 50ms p95)
- Voice latency (target: < 150ms)
- Error rate (target: < 0.1%)
```

---

## 9. Checklist triển khai

### Phase 1: MVP (< 1,000 users)
- [ ] Supabase Free/Pro tier
- [ ] Firebase Spark (free) tier
- [ ] Single Agora app
- [ ] Vercel hosting

### Phase 2: Growth (1,000 - 10,000 users)
- [ ] Supabase Pro + connection pooling
- [ ] Firebase Blaze (pay-as-you-go)
- [ ] Redis cache (Upstash)
- [ ] CDN cho static assets

### Phase 3: Scale (10,000 - 100,000 users)
- [ ] Supabase Enterprise
- [ ] Firebase sharding
- [ ] Multiple voice server regions
- [ ] Load balancing
- [ ] Database read replicas

---

## 10. Kết luận

**CÓ, app hoàn toàn có thể scale đến hàng ngàn người dùng!**

| Bottleneck | Giải pháp |
|------------|-----------|
| Database connections | PgBouncer + connection pooling |
| Realtime updates | Firebase cho ephemeral data |
| Voice quality | Multi-region Agora servers |
| Query speed | Materialized views + Redis cache |
| Global latency | Edge functions + CDN |

> 💡 **Pro tip**: Bắt đầu với kiến trúc đơn giản, thêm complexity khi cần.
> Scale theo nhu cầu thực tế, không over-engineer từ đầu!
