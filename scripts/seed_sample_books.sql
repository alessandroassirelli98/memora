-- Insert sample books for testing (replace with actual user ID)
-- This is just for demonstration - in production, books would be added through the API

INSERT INTO books (user_id, title, author, status, rating, notes, date_added, date_completed) VALUES
(
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'Atomic Habits',
    'James Clear',
    'completed',
    5,
    'Excellent book on building good habits and breaking bad ones. The 1% better every day concept is powerful.',
    '2024-01-15 10:00:00+00',
    '2024-02-01 15:30:00+00'
),
(
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'The Psychology of Money',
    'Morgan Housel',
    'reading',
    NULL,
    'Great insights into how psychology affects our financial decisions.',
    '2024-02-10 09:15:00+00',
    NULL
),
(
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'Sapiens: A Brief History of Humankind',
    'Yuval Noah Harari',
    'want-to-read',
    NULL,
    'Recommended by several friends. Looking forward to reading about human evolution.',
    '2024-02-15 14:20:00+00',
    NULL
),
(
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'Deep Work',
    'Cal Newport',
    'completed',
    4,
    'Good strategies for focused work in a distracted world.',
    '2024-01-01 08:00:00+00',
    '2024-01-20 18:45:00+00'
);
