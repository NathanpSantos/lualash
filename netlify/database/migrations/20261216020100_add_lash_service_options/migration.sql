-- Durações iniciais de agenda (150 min), editáveis no painel da Luiza.
-- Inserção apenas; não altera serviços ou pedidos já existentes.
INSERT INTO "services" ("id", "category", "name", "description", "duration_minutes", "price_cents", "active", "sort_order", "created_at")
VALUES
 ('efeito-kardashian', 'Extensão de cílios', 'Efeito Kardashian', 'Aplicação de extensão de cílios. Duração estimada; a Luiza confirma os detalhes do pedido.', 150, NULL, true, 10, now()::text),
 ('volume-brasileiro', 'Extensão de cílios', 'Volume Brasileiro', 'Aplicação de extensão de cílios. Duração estimada; a Luiza confirma os detalhes do pedido.', 150, NULL, true, 20, now()::text),
 ('efeito-fox', 'Extensão de cílios', 'Efeito Fox', 'Aplicação de extensão de cílios. Duração estimada; a Luiza confirma os detalhes do pedido.', 150, NULL, true, 30, now()::text),
 ('efeito-classico', 'Extensão de cílios', 'Efeito Clássico', 'Aplicação de extensão de cílios. Duração estimada; a Luiza confirma os detalhes do pedido.', 150, NULL, true, 40, now()::text)
ON CONFLICT ("id") DO NOTHING;
