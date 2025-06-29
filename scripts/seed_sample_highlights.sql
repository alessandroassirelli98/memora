-- Insert sample highlights for testing (replace with actual user ID and book ID)
-- This is just for demonstration - in production, highlights would be added through the API

INSERT INTO highlights (book_id, user_id, text, note, page_number, chapter, color, date_created) VALUES
(
    '00000000-0000-0000-0000-000000000001', -- Replace with actual book ID
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'You do not rise to the level of your goals. You fall to the level of your systems.',
    'This is such a powerful insight about focusing on systems rather than goals.',
    27,
    'Chapter 1: The Surprising Power of Atomic Habits',
    'yellow',
    '2024-01-20 10:30:00+00'
),
(
    '00000000-0000-0000-0000-000000000001', -- Replace with actual book ID
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'Every action you take is a vote for the type of person you wish to become.',
    'Identity-based habits are more powerful than outcome-based habits.',
    38,
    'Chapter 2: How Your Habits Shape Your Identity',
    'blue',
    '2024-01-22 14:15:00+00'
),
(
    '00000000-0000-0000-0000-000000000001', -- Replace with actual book ID
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'The most effective way to change your habits is to focus not on what you want to achieve, but on who you wish to become.',
    NULL,
    31,
    'Chapter 2: How Your Habits Shape Your Identity',
    'green',
    '2024-01-22 14:20:00+00'
),
(
    '00000000-0000-0000-0000-000000000001', -- Replace with actual book ID
    '00000000-0000-0000-0000-000000000000', -- Replace with actual user ID
    'Habits are the compound interest of self-improvement.',
    'Small changes compound over time to create remarkable results.',
    15,
    'Chapter 1: The Surprising Power of Atomic Habits',
    'purple',
    '2024-01-18 09:45:00+00'
);
