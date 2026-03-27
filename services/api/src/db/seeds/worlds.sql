INSERT INTO worlds (slug, name, description, core_question, colour, sort_order) VALUES
  ('emotions',    'Emotions & self-awareness',   'Understanding, naming, and befriending your inner weather',          'What am I feeling, and what is it telling me?',           '#C8A04A', 1),
  ('mindfulness', 'Mindfulness & gratitude',      'Presence, stillness, and the art of noticing what is good',         'How do I become present to my own life?',                 '#534AB7', 2),
  ('growth',      'Growth mindset & resilience',  'The power of yet, learning from failure, and bouncing forward',      'What can I become if I stay curious and keep trying?',    '#3C6E5A', 3),
  ('values',      'Values & character',           'Who you are when no one is watching',                                'Who am I when no one is watching?',                       '#2A1F4A', 4),
  ('empathy',     'Relationships & empathy',       'Seeing others fully — connection, conflict, and true belonging',     'How do I truly see another person?',                      '#7A6A9A', 5),
  ('purpose',     'Purpose & goal-setting',        'Dreaming big, planning small, and discovering what lights you up',   'What lights me up, and how do I move toward it?',         '#D85A30', 6)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name, description = EXCLUDED.description,
  core_question = EXCLUDED.core_question, colour = EXCLUDED.colour, sort_order = EXCLUDED.sort_order;
