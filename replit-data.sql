--
-- PostgreSQL database dump
--



-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: fabrics; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.fabrics VALUES (1, 'Supplier A', 'A-0001', 'Nylon 100%', '338-366 g/m²', '140-150 cm', 'Anti-static', 'Kids wear', 'Mid-range', '3-4 weeks', 'Popular item with stable supply', '["Durable", "Sustainable", "Low shrinkage", "Small MOQ"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (2, 'Supplier A', 'A-0002', 'Organic Cotton 100%', '132-154 g/m²', '150-160 cm', 'Brushed', 'Kids wear', 'Luxury', '3-4 weeks', 'Customer favorite', '["High stretch"]', 'Good for activewear and fitted garments', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (3, 'Supplier A', 'A-0003', 'Rayon 100%', '309-323 g/m²', '160-170 cm', 'Soft touch', 'Loungewear', 'Mid-range', '3-4 weeks', 'Seasonal item', '["Low shrinkage", "GOTS certified", "Durable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (4, 'Supplier A', 'A-0004', 'Cotton 100%', '233-266 g/m²', '110-120 cm', 'Water repellent', 'Casual wear', 'Luxury', '3-4 weeks', 'Best seller in category', '["Easy care"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (5, 'Supplier A', 'A-0005', 'Linen 55% / Cotton 45%', '103-120 g/m²', '110-120 cm', 'Anti-static', 'Workwear', 'Luxury', '4-6 weeks', 'Recommended for volume orders', '["Easy care", "Low shrinkage", "Small MOQ"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (6, 'Supplier A', 'A-0006', 'Cotton 100%', '370-387 g/m²', '160-170 cm', 'Stretch', 'Home textiles', 'Premium', '6-8 weeks', 'Stock fabric - immediate delivery', '["Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (7, 'Supplier A', 'A-0007', 'Recycled Polyester 100%', '271-296 g/m²', '140-150 cm', 'Quick dry', 'Kids wear', 'Budget', '6-8 weeks', 'Custom colors available', '["GOTS certified", "Color-fast", "Easy care"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (8, 'Supplier A', 'A-0008', 'Rayon 100%', '220-256 g/m²', '140-150 cm', 'Anti-bacterial', 'Formal wear', 'Budget', '2-3 weeks', 'Limited stock available', '["Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (9, 'Supplier A', 'A-0009', 'Tencel 100%', '213-230 g/m²', '160-170 cm', 'Mercerized', 'Formal wear', 'Luxury', '8-12 weeks', 'Sample available upon request', '["GRS certified", "Low shrinkage", "Easy care", "Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (10, 'Supplier A', 'A-0010', 'Polyester 100%', '340-379 g/m²', '150-160 cm', 'Stretch', 'Business casual', 'Premium', '3-4 weeks', 'Recommended for volume orders', '["Quick delivery"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (11, 'Supplier A', 'A-0011', 'Nylon 100%', '151-178 g/m²', '140-150 cm', 'Stretch', 'Sportswear', 'Premium', '8-12 weeks', 'Popular item with stable supply', '["Soft hand", "Durable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (12, 'Supplier A', 'A-0012', 'Cotton 50% / Tencel 50%', '328-357 g/m²', '150-160 cm', 'Enzyme wash', 'Formal wear', 'Budget', '6-8 weeks', 'Popular item with stable supply', '["OEKO-TEX", "Quick delivery", "Organic", "High stretch"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (13, 'Supplier A', 'A-0013', 'Organic Cotton 100%', '209-231 g/m²', '150-160 cm', 'Mercerized', 'Casual wear', 'Luxury', '3-4 weeks', 'Seasonal item', '["Soft hand"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (14, 'Supplier A', 'A-0014', 'Organic Cotton 100%', '142-181 g/m²', '140-150 cm', 'Anti-bacterial', 'Workwear', 'Budget', '3-4 weeks', 'New addition to catalog', '["OEKO-TEX", "Breathable", "Easy care", "Quick delivery"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (15, 'Supplier A', 'A-0015', 'Cotton 100%', '159-195 g/m²', '150-160 cm', 'Anti-static', 'Business casual', 'Luxury', '4-6 weeks', 'Sample available upon request', '["Recycled"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (16, 'Supplier A', 'A-0016', 'Polyester 100%', '344-367 g/m²', '160-170 cm', 'Anti-bacterial', 'Casual wear', 'Mid-range', '6-8 weeks', 'Limited stock available', '["OEKO-TEX", "Sustainable", "Low shrinkage"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (17, 'Supplier A', 'A-0017', 'Linen 55% / Cotton 45%', '317-338 g/m²', '150-160 cm', 'Enzyme wash', 'Formal wear', 'Luxury', '8-12 weeks', 'Popular item with stable supply', '["GRS certified", "Sustainable", "Organic"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (18, 'Supplier A', 'A-0018', 'Recycled Polyester 100%', '146-183 g/m²', '110-120 cm', 'Flame retardant', 'Home textiles', 'Budget', '8-12 weeks', 'Stock fabric - immediate delivery', '["Low shrinkage"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (19, 'Supplier A', 'A-0019', 'Cotton 50% / Tencel 50%', '133-164 g/m²', '150-160 cm', 'Mercerized', 'Sportswear', 'Luxury', '8-12 weeks', 'Customer favorite', '["Sustainable", "Organic"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (20, 'Supplier A', 'A-0020', 'Cotton 60% / Polyester 40%', '344-364 g/m²', '110-120 cm', 'Anti-bacterial', 'Kids wear', 'Luxury', '4-6 weeks', 'MOQ negotiable for repeat orders', '["Recycled", "Durable", "High stretch"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (21, 'Supplier A', 'A-0021', 'Linen 100%', '344-380 g/m²', '140-150 cm', 'Brushed', 'Casual wear', 'Luxury', '2-3 weeks', 'Customer favorite', '["High stretch", "Breathable", "Soft hand"]', 'Good for activewear and fitted garments', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (22, 'Supplier A', 'A-0022', 'Cotton 100%', '306-328 g/m²', '160-170 cm', 'Brushed', 'Business casual', 'Luxury', '3-4 weeks', 'Best seller in category', '["Quick delivery"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (23, 'Supplier A', 'A-0023', 'Wool 100%', '162-173 g/m²', '140-150 cm', 'Stretch', 'Casual wear', 'Mid-range', '6-8 weeks', 'Limited stock available', '["Breathable", "GOTS certified", "Quick delivery"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (24, 'Supplier A', 'A-0024', 'Rayon 100%', '336-349 g/m²', '140-150 cm', 'Silicone softener', 'Home textiles', 'Luxury', '8-12 weeks', 'Popular item with stable supply', '["GRS certified", "Breathable", "Durable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (25, 'Supplier A', 'A-0025', 'Rayon 100%', '273-287 g/m²', '150-160 cm', 'Anti-bacterial', 'Sportswear', 'Budget', '8-12 weeks', 'Stock fabric - immediate delivery', '["High stretch", "Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (26, 'Supplier A', 'A-0026', 'Recycled Polyester 100%', '360-397 g/m²', '160-170 cm', 'UV protection', 'Workwear', 'Mid-range', '8-12 weeks', 'New addition to catalog', '["Small MOQ", "Durable", "Easy care"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (27, 'Supplier A', 'A-0027', 'Cotton 50% / Tencel 50%', '110-139 g/m²', '110-120 cm', 'Anti-bacterial', 'Outerwear', 'Budget', '4-6 weeks', 'Seasonal item', '["Small MOQ"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (28, 'Supplier A', 'A-0028', 'Linen 55% / Cotton 45%', '335-347 g/m²', '150-160 cm', 'Flame retardant', 'Loungewear', 'Mid-range', '3-4 weeks', 'Customer favorite', '["Breathable", "Low shrinkage"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (29, 'Supplier A', 'A-0029', 'Recycled Polyester 100%', '167-197 g/m²', '110-120 cm', 'UV protection', 'Kids wear', 'Luxury', '8-12 weeks', 'Best seller in category', '["Quick delivery", "Low shrinkage", "OEKO-TEX"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (30, 'Supplier B', 'B-0030', 'Tencel 100%', '273-306 g/m²', '140-150 cm', 'UV protection', 'Home textiles', 'Premium', '4-6 weeks', 'Popular item with stable supply', '["Easy care", "Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (31, 'Supplier B', 'B-0031', 'Silk 100%', '255-294 g/m²', '110-120 cm', 'Wrinkle resistant', 'Business casual', 'Premium', '3-4 weeks', 'Popular item with stable supply', '["Quick delivery", "GOTS certified"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (32, 'Supplier B', 'B-0032', 'Rayon 100%', '256-290 g/m²', '150-160 cm', 'Silicone softener', 'Uniforms', 'Luxury', '8-12 weeks', 'New addition to catalog', '["Breathable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (33, 'Supplier B', 'B-0033', 'Nylon 100%', '248-281 g/m²', '150-160 cm', 'Mercerized', 'Home textiles', 'Budget', '4-6 weeks', 'MOQ negotiable for repeat orders', '["Sustainable", "Organic", "GOTS certified"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (34, 'Supplier B', 'B-0034', 'Cotton 50% / Tencel 50%', '325-347 g/m²', '160-170 cm', 'Water repellent', 'Formal wear', 'Luxury', '2-3 weeks', 'Best seller in category', '["Sustainable", "Easy care", "Breathable", "GRS certified"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (35, 'Supplier B', 'B-0035', 'Tencel 100%', '186-223 g/m²', '150-160 cm', 'UV protection', 'Sportswear', 'Luxury', '4-6 weeks', 'Limited stock available', '["Color-fast", "Sustainable", "Low shrinkage", "High stretch"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (36, 'Supplier B', 'B-0036', 'Organic Cotton 100%', '344-372 g/m²', '110-120 cm', 'UV protection', 'Kids wear', 'Luxury', '3-4 weeks', 'Limited stock available', '["Breathable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (37, 'Supplier B', 'B-0037', 'Linen 55% / Cotton 45%', '229-257 g/m²', '150-160 cm', 'Brushed', 'Casual wear', 'Budget', '3-4 weeks', 'Recommended for volume orders', '["GOTS certified", "High stretch", "Breathable", "GRS certified"]', 'Good for activewear and fitted garments', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (38, 'Supplier B', 'B-0038', 'Cotton 80% / Polyester 20%', '257-284 g/m²', '110-120 cm', 'Silicone softener', 'Workwear', 'Budget', '3-4 weeks', 'Sample available upon request', '["Sustainable", "Small MOQ", "Easy care", "GRS certified"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (39, 'Supplier B', 'B-0039', 'Wool 80% / Nylon 20%', '211-221 g/m²', '150-160 cm', 'Brushed', 'Sportswear', 'Mid-range', '3-4 weeks', 'Fast reorder available', '["Durable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (40, 'Supplier B', 'B-0040', 'Cotton 100%', '317-355 g/m²', '140-150 cm', 'Soft touch', 'Uniforms', 'Luxury', '8-12 weeks', 'Sample available upon request', '["Color-fast", "High stretch"]', 'Good for activewear and fitted garments', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (41, 'Supplier B', 'B-0041', 'Tencel 100%', '137-173 g/m²', '160-170 cm', 'Silicone softener', 'Business casual', 'Premium', '4-6 weeks', 'Seasonal item', '["Easy care", "Color-fast", "GOTS certified"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (42, 'Supplier B', 'B-0042', 'Cotton 60% / Polyester 40%', '83-100 g/m²', '160-170 cm', 'Quick dry', 'Uniforms', 'Luxury', '6-8 weeks', 'Limited stock available', '["Quick delivery"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (43, 'Supplier B', 'B-0043', 'Wool 100%', '113-133 g/m²', '140-150 cm', 'Anti-static', 'Outerwear', 'Luxury', '4-6 weeks', 'Stock fabric - immediate delivery', '["Sustainable", "Recycled"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (44, 'Supplier B', 'B-0044', 'Cotton 50% / Tencel 50%', '137-166 g/m²', '160-170 cm', 'Quick dry', 'Uniforms', 'Budget', '8-12 weeks', 'Custom colors available', '["Small MOQ", "Soft hand", "Breathable", "Durable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (45, 'Supplier B', 'B-0045', 'Nylon 100%', '341-364 g/m²', '110-120 cm', 'Mercerized', 'Formal wear', 'Mid-range', '6-8 weeks', 'MOQ negotiable for repeat orders', '["Easy care"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (46, 'Supplier B', 'B-0046', 'Cotton 60% / Polyester 40%', '110-143 g/m²', '160-170 cm', 'Quick dry', 'Home textiles', 'Premium', '2-3 weeks', 'Fast reorder available', '["Color-fast", "OEKO-TEX"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (47, 'Supplier B', 'B-0047', 'Rayon 100%', '248-265 g/m²', '150-160 cm', 'Anti-static', 'Uniforms', 'Mid-range', '8-12 weeks', 'New addition to catalog', '["Breathable", "Small MOQ", "Low shrinkage", "Quick delivery"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (48, 'Supplier B', 'B-0048', 'Polyester 100%', '324-336 g/m²', '140-150 cm', 'UV protection', 'Outerwear', 'Premium', '3-4 weeks', 'Sample available upon request', '["Recycled", "Quick delivery"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (49, 'Supplier B', 'B-0049', 'Recycled Polyester 100%', '135-174 g/m²', '160-170 cm', 'Soft touch', 'Outerwear', 'Mid-range', '8-12 weeks', 'Customer favorite', '["Sustainable", "Quick delivery", "Durable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (50, 'Supplier B', 'B-0050', 'Linen 55% / Cotton 45%', '143-163 g/m²', '110-120 cm', 'Quick dry', 'Business casual', 'Luxury', '3-4 weeks', 'Fast reorder available', '["GOTS certified", "Sustainable", "GRS certified"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (51, 'Supplier B', 'B-0051', 'Cotton 100%', '332-345 g/m²', '160-170 cm', 'Enzyme wash', 'Workwear', 'Luxury', '6-8 weeks', 'MOQ negotiable for repeat orders', '["Low shrinkage"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (52, 'Supplier B', 'B-0052', 'Organic Cotton 100%', '207-231 g/m²', '150-160 cm', 'UV protection', 'Workwear', 'Mid-range', '2-3 weeks', 'Best seller in category', '["GOTS certified", "Sustainable", "Organic"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (53, 'Supplier B', 'B-0053', 'Linen 55% / Cotton 45%', '119-137 g/m²', '110-120 cm', 'Anti-bacterial', 'Loungewear', 'Premium', '2-3 weeks', 'Best seller in category', '["Soft hand", "Color-fast"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (54, 'Supplier B', 'B-0054', 'Polyester 100%', '210-223 g/m²', '110-120 cm', 'Wrinkle resistant', 'Sportswear', 'Premium', '3-4 weeks', 'Seasonal item', '["Color-fast", "Small MOQ"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (55, 'Supplier B', 'B-0055', 'Polyester 100%', '192-207 g/m²', '140-150 cm', 'Flame retardant', 'Loungewear', 'Premium', '3-4 weeks', 'Seasonal item', '["GRS certified"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (56, 'Supplier B', 'B-0056', 'Cotton 60% / Polyester 40%', '360-394 g/m²', '150-160 cm', 'Flame retardant', 'Business casual', 'Luxury', '8-12 weeks', 'New addition to catalog', '["Sustainable", "Small MOQ", "Recycled"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (57, 'Supplier B', 'B-0057', 'Cotton 60% / Polyester 40%', '187-212 g/m²', '140-150 cm', 'Silicone softener', 'Casual wear', 'Luxury', '6-8 weeks', 'Seasonal item', '["Sustainable", "Soft hand", "GOTS certified"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (58, 'Supplier B', 'B-0058', 'Nylon 100%', '322-351 g/m²', '150-160 cm', 'Silicone softener', 'Kids wear', 'Mid-range', '8-12 weeks', 'Popular item with stable supply', '["Small MOQ"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (59, 'Supplier B', 'B-0059', 'Wool 100%', '261-292 g/m²', '150-160 cm', 'Anti-bacterial', 'Kids wear', 'Luxury', '2-3 weeks', 'Custom colors available', '["Color-fast", "GRS certified", "GOTS certified"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (60, 'Supplier B', 'B-0060', 'Tencel 100%', '269-302 g/m²', '110-120 cm', 'Anti-bacterial', 'Kids wear', 'Mid-range', '8-12 weeks', 'Stock fabric - immediate delivery', '["Small MOQ"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (61, 'Supplier B', 'B-0061', 'Nylon 100%', '246-277 g/m²', '160-170 cm', 'Wrinkle resistant', 'Uniforms', 'Luxury', '8-12 weeks', 'MOQ negotiable for repeat orders', '["Small MOQ", "Breathable", "Recycled"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (62, 'Supplier B', 'B-0062', 'Linen 55% / Cotton 45%', '84-114 g/m²', '110-120 cm', 'Quick dry', 'Casual wear', 'Mid-range', '2-3 weeks', 'Sample available upon request', '["Small MOQ", "GRS certified", "GOTS certified", "Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (63, 'Supplier C', 'C-0063', 'Linen 100%', '363-383 g/m²', '150-160 cm', 'Water repellent', 'Casual wear', 'Premium', '8-12 weeks', 'Limited stock available', '["Sustainable", "Quick delivery", "High stretch", "Color-fast"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (64, 'Supplier C', 'C-0064', 'Recycled Polyester 100%', '179-198 g/m²', '160-170 cm', 'Anti-bacterial', 'Sportswear', 'Luxury', '4-6 weeks', 'Seasonal item', '["Durable", "High stretch", "GOTS certified", "Easy care"]', 'Good for activewear and fitted garments', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (65, 'Supplier C', 'C-0065', 'Nylon 100%', '220-242 g/m²', '140-150 cm', 'Brushed', 'Casual wear', 'Budget', '2-3 weeks', 'Stock fabric - immediate delivery', '["Recycled", "GRS certified", "High stretch"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (66, 'Supplier C', 'C-0066', 'Polyester 100%', '141-161 g/m²', '110-120 cm', 'UV protection', 'Business casual', 'Premium', '8-12 weeks', 'Fast reorder available', '["OEKO-TEX"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (67, 'Supplier C', 'C-0067', 'Cotton 60% / Polyester 40%', '205-233 g/m²', '140-150 cm', 'Quick dry', 'Kids wear', 'Mid-range', '6-8 weeks', 'Customer favorite', '["Sustainable", "Organic", "OEKO-TEX"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (68, 'Supplier C', 'C-0068', 'Nylon 100%', '349-368 g/m²', '110-120 cm', 'Wrinkle resistant', 'Workwear', 'Luxury', '4-6 weeks', 'Custom colors available', '["Organic"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (69, 'Supplier C', 'C-0069', 'Recycled Polyester 100%', '204-233 g/m²', '160-170 cm', 'Anti-static', 'Formal wear', 'Budget', '4-6 weeks', 'Limited stock available', '["Low shrinkage", "Color-fast"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (70, 'Supplier C', 'C-0070', 'Polyester 100%', '361-379 g/m²', '140-150 cm', 'Quick dry', 'Formal wear', 'Premium', '8-12 weeks', 'Stock fabric - immediate delivery', '["GOTS certified"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (71, 'Supplier C', 'C-0071', 'Wool 80% / Nylon 20%', '98-132 g/m²', '110-120 cm', 'Soft touch', 'Workwear', 'Premium', '8-12 weeks', 'New addition to catalog', '["Low shrinkage", "OEKO-TEX", "Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (72, 'Supplier C', 'C-0072', 'Cotton 60% / Polyester 40%', '296-329 g/m²', '140-150 cm', 'Wrinkle resistant', 'Casual wear', 'Budget', '6-8 weeks', 'Limited stock available', '["Quick delivery", "Breathable", "Low shrinkage", "Color-fast"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (73, 'Supplier C', 'C-0073', 'Recycled Polyester 100%', '146-181 g/m²', '150-160 cm', 'Anti-static', 'Loungewear', 'Mid-range', '2-3 weeks', 'New addition to catalog', '["Sustainable", "Organic", "GOTS certified", "Easy care"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (74, 'Supplier C', 'C-0074', 'Cotton 60% / Polyester 40%', '246-276 g/m²', '140-150 cm', 'Soft touch', 'Uniforms', 'Budget', '3-4 weeks', 'Custom colors available', '["Breathable", "Low shrinkage", "High stretch", "Small MOQ"]', 'Good for activewear and fitted garments', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (75, 'Supplier C', 'C-0075', 'Rayon 100%', '377-393 g/m²', '110-120 cm', 'UV protection', 'Kids wear', 'Mid-range', '6-8 weeks', 'New addition to catalog', '["Quick delivery", "High stretch"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (76, 'Supplier C', 'C-0076', 'Wool 100%', '350-373 g/m²', '110-120 cm', 'Silicone softener', 'Casual wear', 'Premium', '3-4 weeks', 'Seasonal item', '["Quick delivery", "OEKO-TEX"]', 'In-stock item for fast turnaround', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (77, 'Supplier C', 'C-0077', 'Cotton 50% / Tencel 50%', '131-156 g/m²', '150-160 cm', 'UV protection', 'Formal wear', 'Budget', '6-8 weeks', 'Seasonal item', '["Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (78, 'Supplier C', 'C-0078', 'Polyester 100%', '247-259 g/m²', '150-160 cm', 'UV protection', 'Business casual', 'Luxury', '6-8 weeks', 'New addition to catalog', '["Quick delivery", "Recycled", "Color-fast", "High stretch"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (79, 'Supplier C', 'C-0079', 'Linen 100%', '106-125 g/m²', '140-150 cm', 'Silicone softener', 'Casual wear', 'Premium', '2-3 weeks', 'Custom colors available', '["Soft hand"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (80, 'Supplier C', 'C-0080', 'Linen 55% / Cotton 45%', '273-293 g/m²', '110-120 cm', 'Anti-static', 'Uniforms', 'Luxury', '3-4 weeks', 'Sample available upon request', '["Sustainable", "Organic"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (81, 'Supplier C', 'C-0081', 'Silk 100%', '165-195 g/m²', '110-120 cm', 'Quick dry', 'Business casual', 'Mid-range', '2-3 weeks', 'Custom colors available', '["Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (82, 'Supplier C', 'C-0082', 'Cotton 50% / Tencel 50%', '362-385 g/m²', '140-150 cm', 'Soft touch', 'Uniforms', 'Budget', '4-6 weeks', 'Fast reorder available', '["GRS certified"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (83, 'Supplier C', 'C-0083', 'Polyester 100%', '94-116 g/m²', '150-160 cm', 'Soft touch', 'Kids wear', 'Luxury', '2-3 weeks', 'Customer favorite', '["Small MOQ"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (84, 'Supplier C', 'C-0084', 'Linen 55% / Cotton 45%', '251-266 g/m²', '140-150 cm', 'Anti-static', 'Formal wear', 'Luxury', '3-4 weeks', 'Seasonal item', '["Sustainable", "OEKO-TEX", "Quick delivery"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (85, 'Supplier C', 'C-0085', 'Rayon 100%', '213-227 g/m²', '110-120 cm', 'No finish', 'Business casual', 'Luxury', '4-6 weeks', 'Sample available upon request', '["OEKO-TEX", "Durable"]', '', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (86, 'Supplier C', 'C-0086', 'Recycled Polyester 100%', '186-218 g/m²', '140-150 cm', 'Water repellent', 'Casual wear', 'Luxury', '8-12 weeks', 'Seasonal item', '["Durable", "Recycled", "Organic", "Sustainable"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');
INSERT INTO public.fabrics VALUES (87, 'Supplier C', 'C-0087', 'Nylon 100%', '226-249 g/m²', '110-120 cm', 'Soft touch', 'Loungewear', 'Premium', '4-6 weeks', 'Stock fabric - immediate delivery', '["GOTS certified", "Sustainable", "Low shrinkage"]', 'Eco-friendly option, certification documents available', NULL, '2026-01-18 14:55:01.687781', '2026-01-18 14:55:01.687781');


--
-- Data for Name: proposal_packs; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.proposal_packs VALUES (1, '2026-01-18 13:24:01.080824', '{"notes": "任意", "item_use": "春シャツ", "priorities": ["透けにくい", "防シワ", "クリア"], "brand_image": "ミニマル、上品、クリーン", "budget_range": "Mid", "ng_conditions": ["強い光沢はNG", "毛羽立ちはNG"], "lead_time_need": "通常"}', '[{"tags": ["透けにくい", "防シワ", "クリア"], "notes": "白は透け感要確認", "supplier": "Supplier A", "tag_note": "クリーン寄りを狙える可能性", "use_case": "春シャツ", "composition": "Cotton 100%", "price_range": "Mid", "supplier_sku": "A-0001", "width_cm_range": "145–150", "finish_function": "形態安定（要確認）", "lead_time_range": "4–6 weeks", "weight_gsm_range": "120–140"}, {"tags": ["防シワ", "家庭洗濯OK", "マット感"], "notes": "ピリング注意（要確認）", "supplier": "Supplier B", "tag_note": "", "use_case": "春シャツ", "composition": "Polyester 65% Cotton 35%", "price_range": "Low–Mid", "supplier_sku": "B-0042", "width_cm_range": "145–150", "finish_function": "イージーケア", "lead_time_range": "2–3 weeks", "weight_gsm_range": "130–150"}, {"tags": ["ナチュラル", "通気性", "表面感"], "notes": "シワ感は要サンプル確認", "supplier": "Supplier C", "tag_note": "差別化の候補（要確認）", "use_case": "春シャツ", "composition": "Cotton 70% Linen 30%", "price_range": "Mid–High", "supplier_sku": "C-0108", "width_cm_range": "140–150", "finish_function": "ナチュラル仕上げ（要確認）", "lead_time_range": "5–8 weeks", "weight_gsm_range": "110–130"}, {"tags": ["クリア", "ハリ感", "透けにくい"], "notes": "白は透けにくさ要確認", "supplier": "Supplier A", "tag_note": "", "use_case": "春シャツ", "composition": "Cotton 100%", "price_range": "Mid", "supplier_sku": "A-0022", "width_cm_range": "145–150", "finish_function": "高密度（要確認）", "lead_time_range": "3–5 weeks", "weight_gsm_range": "140–160"}, {"tags": ["防シワ", "速乾", "やや光沢（要確認）"], "notes": "光沢感は要確認（NGの可能性）", "supplier": "Supplier B", "tag_note": "", "use_case": "春シャツ", "composition": "Polyester 100%", "price_range": "Low", "supplier_sku": "B-0099", "width_cm_range": "150", "finish_function": "防シワ", "lead_time_range": "2–4 weeks", "weight_gsm_range": "120–140"}]', '[{"supplier": "Supplier A", "supplier_sku": "A-0001"}, {"supplier": "Supplier B", "supplier_sku": "B-0042"}, {"supplier": "Supplier C", "supplier_sku": "C-0108"}]', '{"chat_proposal": {"lines": ["Picked 3 candidates for your spring shirt request.", "Candidate A matches well with your needs and priorities.", "Candidate B offers quick lead time and good value.", "Candidate C has a unique natural texture potential.", "Let''s prioritize getting samples to confirm attributes."]}, "comparison_table": [{"cautions": "白は透け感要確認", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "use_match": "春シャツ", "price_position": "Mid", "differentiation": {"note": "クリーン寄りを狙える可能性", "tags": ["透けにくい", "防シワ"]}}, {"cautions": "ピリング注意（要確認）", "candidate": {"supplier": "Supplier B", "supplier_sku": "B-0042"}, "use_match": "春シャツ", "price_position": "Low–Mid", "differentiation": {"note": "-", "tags": ["防シワ"]}}, {"cautions": "シワ感は要サンプル確認", "candidate": {"supplier": "Supplier C", "supplier_sku": "C-0108"}, "use_match": "春シャツ", "price_position": "Mid–High", "differentiation": {"note": "差別化の候補（要確認）", "tags": ["ナチュラル"]}}], "proposal_reasons": [{"candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "use_match_line": "Perfect match for your spring shirt needs.", "needs_sample_check": ["確認白透け感"], "differentiation_line": "Strong anti-sheer and wrinkle properties.", "price_and_caution_line": "Mid-range price; confirmation needed on sheer."}, {"candidate": {"supplier": "Supplier B", "supplier_sku": "B-0042"}, "use_match_line": "Also suitable for spring shirts.", "needs_sample_check": ["ピリング確認"], "differentiation_line": "Quick lead time with easy care attributes.", "price_and_caution_line": "Lower price; possible pilling issues need check."}, {"candidate": {"supplier": "Supplier C", "supplier_sku": "C-0108"}, "use_match_line": "Fits well for spring shirt application.", "needs_sample_check": ["シワ確認"], "differentiation_line": "Natural finish offers texture alternatives.", "price_and_caution_line": "Higher price range; needs wrinkle sample check."}], "dropped_candidates": [], "selected_candidates": [{"set_role": "main", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "one_liner": "Cotton fabric with possible stability features."}, {"set_role": "value_or_leadtime", "candidate": {"supplier": "Supplier B", "supplier_sku": "B-0042"}, "one_liner": "Blend with easy care; quicker lead time option."}, {"set_role": "differentiation", "candidate": {"supplier": "Supplier C", "supplier_sku": "C-0108"}, "one_liner": "Natural finish; potential for different texture."}]}', '【候補選定（3〜5件）】
Supplier A/A-0001（①メイン）: Cotton fabric with possible stability features.
Supplier B/B-0042（②コスパ/納期）: Blend with easy care; quicker lead time option.
Supplier C/C-0108（③差別化）: Natural finish; potential for different texture.

【比較表】
候補（Supplier/SKU） | 用途一致 | 差別化ポイント | 価格帯 | 注意点
---|---|---|---|---
Supplier A/A-0001 | 春シャツ | 透けにくい, 防シワ（クリーン寄りを狙える可能性） | Mid | 白は透け感要確認
Supplier B/B-0042 | 春シャツ | 防シワ（-） | Low–Mid | ピリング注意（要確認）
Supplier C/C-0108 | 春シャツ | ナチュラル（差別化の候補（要確認）） | Mid–High | シワ感は要サンプル確認

【提案理由（候補別）】
■ Supplier A/A-0001
  用途: Perfect match for your spring shirt needs.
  差別化: Strong anti-sheer and wrinkle properties.
  価格/注意: Mid-range price; confirmation needed on sheer.
  要サンプル確認: 確認白透け感
■ Supplier B/B-0042
  用途: Also suitable for spring shirts.
  差別化: Quick lead time with easy care attributes.
  価格/注意: Lower price; possible pilling issues need check.
  要サンプル確認: ピリング確認
■ Supplier C/C-0108
  用途: Fits well for spring shirt application.
  差別化: Natural finish offers texture alternatives.
  価格/注意: Higher price range; needs wrinkle sample check.
  要サンプル確認: シワ確認

【チャット提案文】
Picked 3 candidates for your spring shirt request.
Candidate A matches well with your needs and priorities.
Candidate B offers quick lead time and good value.
Candidate C has a unique natural texture potential.
Let''s prioritize getting samples to confirm attributes.
');
INSERT INTO public.proposal_packs VALUES (2, '2026-01-18 17:18:53.314257', '{"item_use": "Spring jacket", "priorities": ["Softness"], "brand_image": "Minimalist", "budget_range": "Mid", "ng_conditions": [], "lead_time_need": "Normal"}', '[{"tags": ["Durable", "Sustainable", "Low shrinkage", "Small MOQ"], "notes": "Popular item with stable supply", "supplier": "Supplier A", "tag_note": "Eco-friendly option, certification documents available", "use_case": "Kids wear", "composition": "Nylon 100%", "price_range": "Mid-range", "supplier_sku": "A-0001", "width_cm_range": "140-150 cm", "finish_function": "Anti-static", "lead_time_range": "3-4 weeks", "weight_gsm_range": "338-366 g/m²"}, {"tags": ["High stretch"], "notes": "Customer favorite", "supplier": "Supplier A", "tag_note": "Good for activewear and fitted garments", "use_case": "Kids wear", "composition": "Organic Cotton 100%", "price_range": "Luxury", "supplier_sku": "A-0002", "width_cm_range": "150-160 cm", "finish_function": "Brushed", "lead_time_range": "3-4 weeks", "weight_gsm_range": "132-154 g/m²"}, {"tags": ["Low shrinkage", "GOTS certified", "Durable"], "notes": "Seasonal item", "supplier": "Supplier A", "use_case": "Loungewear", "composition": "Rayon 100%", "price_range": "Mid-range", "supplier_sku": "A-0003", "width_cm_range": "160-170 cm", "finish_function": "Soft touch", "lead_time_range": "3-4 weeks", "weight_gsm_range": "309-323 g/m²"}]', '[{"supplier": "Supplier A", "supplier_sku": "A-0001"}, {"supplier": "Supplier A", "supplier_sku": "A-0002"}, {"supplier": "Supplier A", "supplier_sku": "A-0003"}]', '{"chat_proposal": {"lines": ["Hi, picked 3 fabric options for your spring jacket.", "A-0003 is a soft touch rayon, likely a strong match.", "A-0001 offers durability/ecological tags in mid-price.", "A-0002 is high stretch organic cotton, luxury side.", "Recommend sample check for softness/stretch usage."]}, "proposal_email": {"email_body": "お世話になります。春ジャケット向け生地候補を以下ご提案いたします。\nサプライヤーA: A-0003, A-0001, A-0002\n各生地の柔らかさや伸縮性について要サンプル確認をおすすめします。価格は中価格帯〜高価格帯です。ご検討ください。", "email_next_actions": ["サンプル手配のご検討", "ご予算の確認"], "email_subject_candidates": ["【ご提案】春ジャケット向け生地候補のご案内", "春ジャケット生地ご提案"]}, "comparison_table": [{"cautions": "Needs sample check for softness", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0003"}, "use_match": "Fits spring jacket, soft touch", "price_position": "Mid-range", "differentiation": {"note": "Seasonal item", "tags": ["Low shrinkage", "Durable"]}}, {"cautions": "-", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "use_match": "Versatile fabric, eco-friendly", "price_position": "Mid-range", "differentiation": {"note": "Popular item", "tags": ["Durable", "Sustainable"]}}, {"cautions": "Needs sample check for jacket use", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0002"}, "use_match": "High stretch, activewear use noted", "price_position": "Luxury", "differentiation": {"note": "Luxury organic cotton", "tags": ["High stretch"]}}], "proposal_reasons": [{"candidate": {"supplier": "Supplier A", "supplier_sku": "A-0003"}, "use_match_line": "Strong match for spring jackets with soft touch finish.", "needs_sample_check": ["softness"], "differentiation_line": "Seasonal item with low shrinkage and durable tags.", "price_and_caution_line": "Mid-range price; softness needs confirmation."}, {"candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "use_match_line": "Durable nylon suits versatile use; anti-static noted.", "needs_sample_check": [], "differentiation_line": "Eco-friendly tags and small MOQ feature.", "price_and_caution_line": "Mid-range price; stable supply available."}, {"candidate": {"supplier": "Supplier A", "supplier_sku": "A-0002"}, "use_match_line": "High stretch cotton may suit fitted spring jackets.", "needs_sample_check": ["stretch handling", "jacket fit"], "differentiation_line": "Luxury fabric with organic certification potential.", "price_and_caution_line": "Top price range; jacket fit needs confirmation."}], "dropped_candidates": [{"candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "drop_reason": "Alternative matches selected for differentiation."}], "selected_candidates": [{"set_role": "main", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0003"}, "one_liner": "Rayon fabric with soft touch, fits spring jacket use."}, {"set_role": "value_or_leadtime", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0001"}, "one_liner": "Durable nylon fabric, mid-range price and stable supply."}, {"set_role": "differentiation", "candidate": {"supplier": "Supplier A", "supplier_sku": "A-0002"}, "one_liner": "Luxury organic cotton fabric with high stretch."}]}', '【候補選定（3〜5件）】
Supplier A/A-0003（①メイン）: Rayon fabric with soft touch, fits spring jacket use.
Supplier A/A-0001（②コスパ/納期）: Durable nylon fabric, mid-range price and stable supply.
Supplier A/A-0002（③差別化）: Luxury organic cotton fabric with high stretch.

【比較表】
候補（Supplier/SKU） | 用途一致 | 差別化ポイント | 価格帯 | 注意点
---|---|---|---|---
Supplier A/A-0003 | Fits spring jacket, soft touch | Low shrinkage, Durable（Seasonal item） | Mid-range | Needs sample check for softness
Supplier A/A-0001 | Versatile fabric, eco-friendly | Durable, Sustainable（Popular item） | Mid-range | -
Supplier A/A-0002 | High stretch, activewear use noted | High stretch（Luxury organic cotton） | Luxury | Needs sample check for jacket use

【提案理由（候補別）】
■ Supplier A/A-0003
  用途: Strong match for spring jackets with soft touch finish.
  差別化: Seasonal item with low shrinkage and durable tags.
  価格/注意: Mid-range price; softness needs confirmation.
  要サンプル確認: softness
■ Supplier A/A-0001
  用途: Durable nylon suits versatile use; anti-static noted.
  差別化: Eco-friendly tags and small MOQ feature.
  価格/注意: Mid-range price; stable supply available.
■ Supplier A/A-0002
  用途: High stretch cotton may suit fitted spring jackets.
  差別化: Luxury fabric with organic certification potential.
  価格/注意: Top price range; jacket fit needs confirmation.
  要サンプル確認: stretch handling, jacket fit

【チャット提案文】
Hi, picked 3 fabric options for your spring jacket.
A-0003 is a soft touch rayon, likely a strong match.
A-0001 offers durability/ecological tags in mid-price.
A-0002 is high stretch organic cotton, luxury side.
Recommend sample check for softness/stretch usage.

【提案メール】
件名候補:
  - 【ご提案】春ジャケット向け生地候補のご案内
  - 春ジャケット生地ご提案

本文:
お世話になります。春ジャケット向け生地候補を以下ご提案いたします。
サプライヤーA: A-0003, A-0001, A-0002
各生地の柔らかさや伸縮性について要サンプル確認をおすすめします。価格は中価格帯〜高価格帯です。ご検討ください。

次のアクション:
  - サンプル手配のご検討
  - ご予算の確認

【落とした候補（任意・最大3件）】
Supplier A/A-0001: Alternative matches selected for differentiation.');


--
-- Name: fabrics_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.fabrics_id_seq', 87, true);


--
-- Name: proposal_packs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.proposal_packs_id_seq', 2, true);


--
-- PostgreSQL database dump complete
--

