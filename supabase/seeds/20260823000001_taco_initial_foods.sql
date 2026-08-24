-- Seed Inicial de 23 alimentos brasileiros da Tabela TACO (Tabela Brasileira de Composição de Alimentos)
insert into public.foods (
  source, external_id, canonical_name, aliases, food_state,
  kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g
) values
(
  'TACO', 'TACO_001', 'Arroz branco cozido',
  array['arroz', 'arroz cozido', 'arroz simples', 'arroz agulhinha cozido', 'arroz branco'],
  'cozido', 128, 2.5, 28.1, 0.2, 1.6
),
(
  'TACO', 'TACO_002', 'Arroz integral cozido',
  array['arroz integral', 'arroz marrom', 'arroz cateto integral'],
  'cozido', 124, 2.6, 25.8, 1.0, 2.7
),
(
  'TACO', 'TACO_003', 'Feijão carioca cozido',
  array['feijao', 'feijão', 'feijão carioca', 'feijao cozido', 'concha de feijão'],
  'cozido', 76, 4.8, 13.6, 0.5, 8.5
),
(
  'TACO', 'TACO_004', 'Feijão preto cozido',
  array['feijão preto', 'feijao preto', 'feijão de feijoada'],
  'cozido', 77, 4.5, 14.0, 0.5, 8.4
),
(
  'TACO', 'TACO_005', 'Peito de frango grelhado',
  array['frango', 'peito de frango', 'frango grelhado', 'file de frango', 'filé de frango grelhado'],
  'grelhado', 159, 32.0, 0.0, 2.5, 0.0
),
(
  'TACO', 'TACO_006', 'Coxa de frango assada',
  array['coxa de frango', 'sobrecoxa de frango', 'frango assado', 'coxa assada'],
  'assado', 215, 28.5, 0.0, 10.5, 0.0
),
(
  'TACO', 'TACO_007', 'Carne bovina patinho grelhado',
  array['bife grelhado', 'patinho grelhado', 'carne grelhada', 'bife', 'carne bovina'],
  'grelhado', 219, 35.9, 0.0, 7.3, 0.0
),
(
  'TACO', 'TACO_008', 'Carne bovina moída refogada',
  array['carne moída', 'carne moida', 'carne moída refogada', 'picadinho'],
  'refogado', 212, 26.7, 0.0, 11.0, 0.0
),
(
  'TACO', 'TACO_009', 'Ovo de galinha frito',
  array['ovo frito', 'ovo estalado', 'ovo frito no óleo'],
  'frito', 240, 15.6, 1.2, 18.6, 0.0
),
(
  'TACO', 'TACO_010', 'Ovo de galinha cozido',
  array['ovo cozido', 'ovo de galinha', 'ovo', 'ovos cozidos'],
  'cozido', 146, 13.3, 0.6, 9.5, 0.0
),
(
  'TACO', 'TACO_011', 'Batata inglesa cozida',
  array['batata cozida', 'batata inglesa', 'batata simples', 'pure de batata'],
  'cozido', 52, 1.2, 11.9, 0.0, 1.3
),
(
  'TACO', 'TACO_012', 'Mandioca cozida',
  array['aipim cozido', 'macaxeira cozida', 'mandioca', 'aipim', 'macaxeira'],
  'cozido', 125, 0.6, 30.1, 0.3, 1.6
),
(
  'TACO', 'TACO_013', 'Batata doce cozida',
  array['batata doce', 'batata doce roxa cozida'],
  'cozido', 77, 0.6, 18.4, 0.1, 2.2
),
(
  'TACO', 'TACO_014', 'Azeite de oliva extra virgem',
  array['azeite', 'azeite de oliva', 'óleo de oliva', 'fio de azeite'],
  'óleo', 884, 0.0, 0.0, 100.0, 0.0
),
(
  'TACO', 'TACO_015', 'Manteiga sem sal',
  array['manteiga', 'manteiga comum', 'ponta de faca de manteiga'],
  'gordura', 726, 0.4, 0.1, 82.4, 0.0
),
(
  'TACO', 'TACO_016', 'Alface americana crua',
  array['alface', 'alface americana', 'alface crespa', 'folhas de alface', 'salada verde'],
  'cru', 9, 0.9, 1.7, 0.1, 1.0
),
(
  'TACO', 'TACO_017', 'Tomate cru com semente',
  array['tomate', 'fatias de tomate', 'tomate cru', 'salada de tomate'],
  'cru', 15, 1.1, 3.1, 0.2, 1.2
),
(
  'TACO', 'TACO_018', 'Banana nanica crua',
  array['banana', 'banana nanica', 'banana d água', 'banana prata'],
  'cru', 92, 1.4, 23.8, 0.1, 1.9
),
(
  'TACO', 'TACO_019', 'Maçã fuji com casca',
  array['maçã', 'maca', 'maçã fuji', 'maçã gala'],
  'cru', 56, 0.3, 15.2, 0.0, 1.3
),
(
  'TACO', 'TACO_020', 'Pão francês de trigo',
  array['pão francês', 'pao frances', 'pão de sal', 'pãozinho', 'pão d água'],
  'assado', 300, 8.0, 58.6, 3.1, 2.3
),
(
  'TACO', 'TACO_021', 'Queijo muçarela',
  array['mussarela', 'muçarela', 'queijo mussarela', 'fatia de mussarela'],
  'laticínio', 281, 22.6, 3.0, 19.5, 0.0
),
(
  'TACO', 'TACO_022', 'Farofa de mandioca temperada',
  array['farofa', 'farofa pronta', 'farofa temperada', 'farofa de mandioca'],
  'preparado', 406, 2.1, 80.3, 9.1, 4.2
),
(
  'TACO', 'TACO_023', 'Açúcar refinado',
  array['açúcar', 'acucar', 'açúcar branco', 'colher de açúcar'],
  'refinado', 387, 0.0, 99.5, 0.0, 0.0
)
on conflict (source, external_id) do update set
  canonical_name = excluded.canonical_name,
  aliases = excluded.aliases,
  food_state = excluded.food_state,
  kcal_per_100g = excluded.kcal_per_100g,
  protein_per_100g = excluded.protein_per_100g,
  carbs_per_100g = excluded.carbs_per_100g,
  fat_per_100g = excluded.fat_per_100g,
  fiber_per_100g = excluded.fiber_per_100g;
