-- Seed a dedicated men's tailored-trouser category with five products.
-- Each product gets four colors x four sizes (16 variants), with sample stock
-- of 20 units per variant, matching the existing catalog seed convention.
-- Product photos are stored in the public Supabase Storage bucket "image products".
WITH category AS (
  INSERT INTO public.categories (name, slug, image, description, tag)
  VALUES (
    'Quần tây nam',
    'quan-tay-nam',
    'https://pwezkmvuiuxvssaglkse.supabase.co/storage/v1/object/public/image%20products/products/quan-tay-nam-basic.png',
    'Quần tây nam công sở với nhiều form dáng, màu sắc và size; phù hợp đi làm, gặp gỡ và sự kiện.',
    'men'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    image = EXCLUDED.image,
    description = EXCLUDED.description,
    tag = EXCLUDED.tag
  RETURNING id
),
seed (slug, model_code, name, description, base_price, image_url, material) AS (
  VALUES
    (
      'quan-tay-nam-basic', 'BASIC', 'Quần tây nam Basic',
      'Quần tây nam Basic dáng straight cổ điển, cạp vừa, có túi hai bên và túi sau. Chất vải cotton pha co giãn nhẹ, phù hợp trang phục công sở hằng ngày. Có size S, M, L, XL và màu Đen, Xám than, Xanh navy, Be.',
      399000::numeric,
      'https://pwezkmvuiuxvssaglkse.supabase.co/storage/v1/object/public/image%20products/products/quan-tay-nam-basic.png',
      'Cotton pha spandex'
    ),
    (
      'quan-tay-nam-daily', 'DAILY', 'Quần tây nam Daily',
      'Quần tây nam Daily dáng slim-straight gọn gàng, bề mặt vải mịn và dễ phối cùng sơ mi hoặc áo polo. Có size S, M, L, XL và màu Đen, Xám than, Xanh navy, Be.',
      429000::numeric,
      'https://pwezkmvuiuxvssaglkse.supabase.co/storage/v1/object/public/image%20products/products/quan-tay-nam-daily.png',
      'Polyester pha viscose và spandex'
    ),
    (
      'quan-tay-nam-weekend', 'WEEKEND', 'Quần tây nam Weekend',
      'Quần tây nam Weekend dáng relaxed có ly nhẹ phía trước, tạo cảm giác thoải mái khi di chuyển nhưng vẫn lịch sự. Có size S, M, L, XL và màu Đen, Xám than, Xanh navy, Be.',
      459000::numeric,
      'https://pwezkmvuiuxvssaglkse.supabase.co/storage/v1/object/public/image%20products/products/quan-tay-nam-weekend.png',
      'Cotton twill pha spandex'
    ),
    (
      'quan-tay-nam-urban', 'URBAN', 'Quần tây nam Urban',
      'Quần tây nam Urban dáng tapered hiện đại, ống thu nhẹ về gấu, phù hợp phối cùng sơ mi, áo knit hoặc blazer. Có size S, M, L, XL và màu Đen, Xám than, Xanh navy, Be.',
      489000::numeric,
      'https://pwezkmvuiuxvssaglkse.supabase.co/storage/v1/object/public/image%20products/products/quan-tay-nam-urban.png',
      'Polyester pha viscose'
    ),
    (
      'quan-tay-nam-premium', 'PREMIUM', 'Quần tây nam Premium',
      'Quần tây nam Premium dáng straight chỉn chu, chất vải len pha có độ rũ, phù hợp môi trường công sở và sự kiện. Có size S, M, L, XL và màu Đen, Xám than, Xanh navy, Be.',
      599000::numeric,
      'https://pwezkmvuiuxvssaglkse.supabase.co/storage/v1/object/public/image%20products/products/quan-tay-nam-premium.png',
      'Len pha polyester'
    )
),
inserted_products AS (
  INSERT INTO public.products (
    name, description, base_price, image_url, gender_id,
    category_id, slug, material
  )
  SELECT
    s.name, s.description, s.base_price, jsonb_build_array(s.image_url), 1,
    c.id, s.slug, s.material
  FROM seed s
  CROSS JOIN category c
  WHERE NOT EXISTS (
    SELECT 1 FROM public.products p WHERE p.slug = s.slug
  )
  RETURNING id, slug
),
product_rows AS (
  SELECT ip.id, s.slug, s.model_code, s.base_price
  FROM inserted_products ip
  JOIN seed s ON s.slug = ip.slug
  UNION ALL
  SELECT p.id, s.slug, s.model_code, s.base_price
  FROM public.products p
  JOIN seed s ON s.slug = p.slug
  WHERE NOT EXISTS (
    SELECT 1 FROM inserted_products ip WHERE ip.slug = s.slug
  )
),
variant_source AS (
  SELECT
    p.id AS product_id,
    p.base_price AS price,
    color.color_name,
    size.size_name,
    20 AS stock,
    'QT-' || p.model_code || '-' || color.color_code || '-' || size.size_name AS sku
  FROM product_rows p
  CROSS JOIN (VALUES
    ('Đen'::text, 'DEN'::text),
    ('Xám than'::text, 'XAMTHAN'::text),
    ('Xanh navy'::text, 'NAVY'::text),
    ('Be'::text, 'BE'::text)
  ) AS color(color_name, color_code)
  CROSS JOIN (VALUES
    ('S'::text), ('M'::text), ('L'::text), ('XL'::text)
  ) AS size(size_name)
),
inserted_variants AS (
  INSERT INTO public.product_variants (
    product_id, size, color, price, stock, sku
  )
  SELECT
    v.product_id, v.size_name, v.color_name, v.price, v.stock, v.sku
  FROM variant_source v
  WHERE NOT EXISTS (
    SELECT 1 FROM public.product_variants existing
    WHERE existing.product_id = v.product_id
      AND existing.size = v.size_name
      AND existing.color = v.color_name
  )
  ON CONFLICT (sku) DO NOTHING
  RETURNING id
)
SELECT
  (SELECT id FROM category) AS category_id,
  (SELECT count(*) FROM product_rows) AS product_count,
  (SELECT count(*) FROM inserted_products) AS products_added,
  (SELECT count(*) FROM inserted_variants) AS variants_added;
