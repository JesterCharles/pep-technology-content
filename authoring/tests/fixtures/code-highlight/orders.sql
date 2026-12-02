-- Totals per customer ( a comment bracket
SELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.total), 0.00) AS spent
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE c.note <> 'it''s (closed'
  AND c.created_at >= DATE '2026-01-01'
GROUP BY c.name
HAVING COUNT(o.id) > 2 /* nested ( in a block */
ORDER BY spent DESC;

CREATE TABLE ticket (id SERIAL PRIMARY KEY, seat INTEGER NOT NULL, event VARCHAR(80));
