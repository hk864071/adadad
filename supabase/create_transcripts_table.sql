-- Create transcripts table
create table if not exists public.transcripts (
    id uuid default gen_random_uuid() primary key,
    room_id text not null,
    user_id uuid references auth.users(id) not null,
    content text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.transcripts enable row level security;

-- Policies
create policy "Users can insert their own transcripts"
    on public.transcripts for insert
    with check (auth.uid() = user_id);

create policy "Users can view transcripts in their room"
    on public.transcripts for select
    using (true);
