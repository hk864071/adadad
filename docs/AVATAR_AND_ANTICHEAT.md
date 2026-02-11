# LISA - Avatar Assets & Anti-Cheat System Guide

## 1. Cấu trúc Avatar Assets

### Quy tắc đặt tên file trên Supabase Storage

```
storage/avatars/
├── stage_1/
│   ├── lv_1.png      # Avatar level 1
│   ├── lv_5.png      # Avatar level 5
│   ├── lv_10.png     # Avatar level 10
│   ├── lv_15.png
│   ├── lv_20.png
│   ├── lv_25.png
│   └── lv_30.png
├── stage_2/
│   ├── lv_31.png
│   ├── lv_35.png
│   ├── lv_40.png
│   ├── lv_45.png
│   ├── lv_50.png
│   ├── lv_55.png
│   └── lv_60.png
├── stage_3/
│   ├── lv_61.png
│   ├── lv_70.png
│   ├── lv_80.png
│   ├── lv_90.png
│   └── lv_100.png
└── stage_4/
    ├── light/
    │   ├── star_0.png   # Base Light mode avatar
    │   ├── star_1.png   # 1 star
    │   ├── star_3.png   # 3 stars
    │   ├── star_5.png   # 5 stars
    │   └── star_10.png  # 10 stars (legendary)
    └── dark/
        ├── star_0.png
        ├── star_1.png
        ├── star_3.png
        ├── star_5.png
        └── star_10.png
```

### URL Pattern
```
https://<supabase-url>/storage/v1/object/public/avatars/stage_{n}/lv_{m}.png
https://<supabase-url>/storage/v1/object/public/avatars/stage_4/{mode}/star_{n}.png
```

---

## 2. Voice Activity Detection (VAD) - Nhận diện giọng nói

### Vấn đề: Làm sao biết user THỰC SỰ đang nói?

#### Phương pháp 1: Decibel Threshold (Cơ bản)
```
- Đo cường độ âm thanh từ microphone
- Nếu > -30dB → Có âm thanh
- NHƯNG: Có thể fake bằng cách bật nhạc/video
```

#### Phương pháp 2: Voice Activity Detection - VAD (Khuyến nghị)
```
- Sử dụng thư viện VAD như:
  - @ricky0123/vad-web (WebRTC VAD)
  - Silero VAD (ML-based)
  
- Phân biệt được:
  ✓ Tiếng người nói
  ✗ Tiếng nhạc
  ✗ Tiếng ồn môi trường
  ✗ Tiếng video/audio playback
```

#### Phương pháp 3: AI Speech Recognition (Chống gian lận cao nhất)
```
- Gửi audio chunks lên server
- Sử dụng Whisper API hoặc Google Speech-to-Text
- Kiểm tra:
  ✓ Có phải tiếng Anh không?
  ✓ Có nội dung có nghĩa không?
  ✓ Có phải giọng của cùng 1 người không?
```

---

## 3. Hệ thống chống gian lận (Anti-Cheat)

### 3.1 Client-side Checks

| Check | Mục đích |
|-------|----------|
| VAD | Phân biệt tiếng người vs tiếng ồn |
| Audio Fingerprinting | Phát hiện audio lặp lại |
| Session Continuity | Phát hiện tab switching |
| Mic Input Validation | Kiểm tra mic thật vs virtual |

### 3.2 Server-side Validation (QUAN TRỌNG NHẤT!)

```sql
-- Supabase RLS Policy: Chặn client thay đổi trực tiếp
CREATE POLICY "Users cannot update their own stats directly"
ON profiles
FOR UPDATE
USING (false);  -- Không ai được UPDATE trực tiếp

-- Chỉ cho phép qua RPC function
CREATE OR REPLACE FUNCTION update_speaking_time(
  seconds_to_add INT,
  session_token TEXT,
  audio_hash TEXT
)
RETURNS VOID AS $$
BEGIN
  -- 1. Validate session token
  IF NOT is_valid_session(session_token) THEN
    RAISE EXCEPTION 'Invalid session';
  END IF;
  
  -- 2. Check rate limiting (max 1 request/30s)
  IF last_update_too_recent(auth.uid()) THEN
    RAISE EXCEPTION 'Too many requests';
  END IF;
  
  -- 3. Validate reasonable speaking time (max 30s per request)
  IF seconds_to_add > 30 OR seconds_to_add < 0 THEN
    RAISE EXCEPTION 'Invalid time value';
  END IF;
  
  -- 4. Log for audit
  INSERT INTO speaking_logs (user_id, seconds, audio_hash, created_at)
  VALUES (auth.uid(), seconds_to_add, audio_hash, NOW());
  
  -- 5. Update total
  UPDATE profiles
  SET total_seconds = total_seconds + seconds_to_add,
      level = calculate_level(total_seconds + seconds_to_add),
      stage = calculate_stage(calculate_level(total_seconds + seconds_to_add))
  WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 3.3 Fraud Detection Patterns

| Pattern | Hành vi gian lận | Cách phát hiện |
|---------|------------------|----------------|
| Constant Speaking | Nói liên tục không nghỉ | > 10 phút liên tục → Flag |
| Perfect Intervals | Update đúng 30s mỗi lần | Too consistent → Flag |
| No Silence Gaps | Không có khoảng im lặng | Unnatural pattern → Flag |
| Same Audio Hash | Lặp lại audio | Duplicate hash → Block |
| VPN/Proxy | Đổi IP liên tục | IP hopping → Flag |
| Multiple Devices | Cày nhiều thiết bị | Same user, diff devices → Limit |

### 3.4 Punishment System

```
Level 1: Warning - Cảnh báo lần đầu
Level 2: Time Rollback - Trừ thời gian gian lận
Level 3: Temporary Ban - Khóa 24h
Level 4: Stage Reset - Reset về Stage 1
Level 5: Permanent Ban - Khóa vĩnh viễn
```

---

## 4. Flow xử lý an toàn

```
┌─────────────┐
│ User speaks │
└─────┬───────┘
      │
      ▼
┌─────────────────────────┐
│ Client: VAD Detection   │
│ - Check voice activity  │
│ - Calculate duration    │
│ - Generate audio hash   │
└─────────┬───────────────┘
          │ Every 30 seconds
          ▼
┌─────────────────────────┐
│ Client: Send to Server  │
│ - seconds_to_add: 30    │
│ - session_token: xxx    │
│ - audio_hash: abc123    │
└─────────┬───────────────┘
          │
          ▼
┌─────────────────────────┐
│ Server: Validation      │
│ 1. Verify session       │
│ 2. Rate limit check     │
│ 3. Validate time value  │
│ 4. Check audio hash     │
│ 5. Fraud detection      │
└─────────┬───────────────┘
          │
          ▼
┌─────────────────────────┐
│ Server: Update Stats    │
│ - Log to speaking_logs  │
│ - Update total_seconds  │
│ - Recalculate level     │
└─────────┬───────────────┘
          │
          ▼
┌─────────────────────────┐
│ Client: Receive Result  │
│ - Update UI             │
│ - Show level up if any  │
└─────────────────────────┘
```

---

## 5. Tóm tắt

| Layer | Responsibility |
|-------|---------------|
| **Client** | VAD detection, audio hashing, UI updates |
| **Server** | Validation, rate limiting, fraud detection |
| **Database** | RLS policies, audit logs, stats storage |

> ⚠️ **NGUYÊN TẮC VÀNG**: Không bao giờ tin client!
> Mọi logic thăng cấp phải chạy trên server thông qua RPC.
