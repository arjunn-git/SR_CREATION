-- Shri Radha Creation local fixtures. Sample stock is never published.
SELECT public.save_store_product(
  null,
  jsonb_build_object('name', 'Sample school uniform', 'slug', 'sample-school-uniform',
    'sku', 'SRC-LOCAL-SCHOOL', 'price_inr', 899, 'description', 'Local product editor fixture.',
    'category_id', (SELECT id FROM public.categories WHERE slug = 'school-uniforms')),
  '[{"name":"Standard","sku":"SRC-LOCAL-SCHOOL-STD","inventory_count":0,"low_stock_threshold":5,"options":{}}]'
) WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE sku = 'SRC-LOCAL-SCHOOL');
