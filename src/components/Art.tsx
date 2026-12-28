import Image from "next/image";
import FirstPicture from "./FirstPicture";

/**
 * Hand-painted wedding artwork (public/art/*.webp, transparent backgrounds).
 * Originals live in /design-assets. Regenerate sizes if you replace a file.
 */
const art = {
  brass_diya_ring_cushion: [689, 309, "A brass diya beside a red cushion"],
  bridal_kaleere_hangings: [403, 800, "Golden bridal kaleere hangings"],
  dholak_haldi_bowls: [684, 601, "Dholak with haldi bowls and flowers"],
  floral_garland_swag: [739, 479, "A floral garland swag"],
  hero_crest_plaque: [1200, 692, ""],
  // per-theme artwork
  // drawn for Christian & Punjabi designs (scripts/draw-art.mjs)
  chapel_window_gold: [1600, 2200, "A gold chapel window with a small cross and olive sprigs"],
  cross_olive_wreath_gold: [800, 800, "A gold cross in an olive wreath"],
  wedding_bells_bow_gold: [1000, 840, "Two gold wedding bells tied with a ribbon"],
  phulkari_frame: [1600, 2000, "A frame of Punjabi phulkari embroidery"],
  phulkari_corner: [840, 840, ""],
  // new theme artwork (design-assets/newimg)
  banquet_dinner_table_line_art: [1000, 821, ""],
  brass_nilavilakku_standing_lamp: [570, 1000, ""],
  bride_muslim_nikah_gharara_veil: [727, 1000, "Bride in an ivory gharara and veil"],
  bride_north_indian_crimson_lehenga: [669, 1000, "Bride in a crimson lehenga"],
  bride_south_indian_kanchipuram_saree: [327, 1000, "Bride in a Kanchipuram silk saree"],
  burgundy_baroque_frame_hands: [896, 1200, ""],
  carved_wooden_mandap_banana_leaves: [943, 939, "A carved wooden mandap"],
  corner_ornament_emerald_peacock_gold: [897, 893, ""],
  corner_ornament_haldi_marigold_bells: [681, 899, ""],
  corner_ornament_ivory_blush_floral: [861, 905, ""],
  corner_ornament_midnight_navy_baroque: [909, 913, ""],
  corner_ornament_mughal_burgundy_gold: [859, 861, ""],
  corner_ornament_south_indian_temple_mogra: [887, 870, ""],
  couple_holding_hands_editorial_portrait: [896, 1200, "The couple holding hands"],
  dark_temple_maroon_gold_lamp_frame: [772, 1000, ""],
  dulha_dulhan_varmala: [776, 938, "The couple exchanging varmala"],
  festoon_string_lights_cream: [1000, 428, ""],
  festoon_string_lights_dark_navy_gold: [1000, 558, ""],
  gilded_night_style_midnight_navy_gold: [768, 1376, ""],
  groom_muslim_nikah_black_velvet_achkan: [421, 1000, "Groom in a black velvet achkan"],
  groom_north_indian_ivory_sherwani: [388, 1000, "Groom in an ivory sherwani"],
  groom_south_indian_silk_veshti_angavastram: [305, 1000, "Groom in a silk veshti and angavastram"],
  haldi_couple_umbrella: [884, 886, "The couple at their haldi"],
  haldi_door_marigold_bench_stage: [809, 861, ""],
  hanging_floral_latkan_strands: [737, 930, ""],
  hanging_marigold_corner_garlands: [1000, 461, ""],
  havan_kund_sacred_fire: [870, 806, "The sacred fire"],
  ivory_gold_baroque_frame_hands: [896, 1200, ""],
  kolam_marigold_rangoli: [934, 936, ""],
  maktub_style_deckled_paper_dusk_lanterns: [768, 1376, ""],
  mandapam_style_embossed_peonies_seal: [768, 1376, ""],
  mehendi_bride_friends: [853, 534, "Bride with friends at the mehendi"],
  midnight_navy_baroque_frame_hands: [896, 1200, ""],
  midnight_navy_baroque_photo_frame_blank: [736, 1000, ""],
  mughal_fanoos_crescent_cream: [564, 1000, ""],
  mughal_fanoos_crescent_dark_emerald: [658, 1000, ""],
  mughal_mehrab_arch_frame_dark_burgundy: [765, 1000, ""],
  muhurtham_thaali_turmeric_tray: [792, 663, "Thaali tray for the muhurtham"],
  nadaswaram_thavil_instruments: [785, 815, "Nadaswaram and thavil"],
  nikah_arsi_mushaf_signing_tray: [833, 791, "Nikah tray with mirror and scroll"],
  nikah_attar_dates_dry_fruit_tray: [797, 635, ""],
  nikah_candlelit_mughal_stage: [947, 867, "Candlelit nikah stage"],
  nikah_dulha_dulhan: [833, 966, "The couple at their nikah"],
  nikah_floral_parda_curtain: [893, 932, ""],
  oval_bow_crest_frame_cream_blank: [760, 1000, ""],
  oval_bow_crest_frame_dark_gold_blank: [759, 1000, ""],
  qubool_hai_style_ivory_embossed_satin: [768, 1376, ""],
  reception_couple_on_sofa_floral_arch: [756, 962, "The couple at their reception"],
  reception_floral_arch_tufted_sofa: [942, 852, ""],
  red_gold_baroque_photo_frame_blank: [727, 990, ""],
  rihla_style_vintage_car_painted_hills: [768, 1376, "A vintage car on a hill road"],
  rishta_style_ivory_lace_trim: [768, 1376, ""],
  sadya_banana_leaf_wedding_feast: [999, 687, "Sadya feast on a banana leaf"],
  sangeet_couple_dholak_dancers: [708, 896, "Sangeet dancers with dholak"],
  sevenknot_style_sandstone_filigree_petals: [768, 1376, ""],
  south_indian_bride_groom_kanchipuram: [641, 886, "The couple in South Indian wedding attire"],
  south_indian_temple_banana_leaf_arch: [867, 987, "Temple arch with banana leaves"],
  south_indian_wedding_walk_couple: [726, 874, "The couple walking together"],
  twin_kalash_stacked_brass_pots: [924, 829, ""],
  white_floral_olive_foliage_divider_dark: [1000, 254, ""],
  marigold_mango_leaf_toran: [1100, 347, ""],
  floral_rangoli_mandala: [991, 976, ""],
  mehendi_paisley_corner_ornament: [921, 837, ""],
  palace_temple_backdrop: [1100, 692, "A golden temple palace"],
  royal_peacock_pair_scroll: [1030, 764, "A pair of peacocks on a golden scroll"],
  jharokha_arch_window: [728, 1100, ""],
  floral_gold_wedding_arch: [813, 944, ""],
  mogra_rose_hanging_curtain: [442, 1101, ""],
  invitation_card_border_frame: [819, 1100, ""],
  bridal_chhatri_umbrella: [753, 865, ""],
  sindoor_box_bridal_bangles: [878, 681, ""],
  mangal_kalash2: [709, 883, "A mangal kalash with marigolds"],
  floral_ribbon_scroll_banner: [900, 303, "A floral ribbon banner"],
  gold_mandala_monogram_crest: [799, 800, "A floral gold mandala crest"],
  gold_ornamental_dividers: [900, 152, "A gold ornamental divider"],
  golden_ganesha_motif: [461, 665, "Lord Ganesha"],
  indian_sweets_mithai_platter: [800, 586, "A platter of Indian sweets"],
  mangal_kalash: [642, 800, "A mangal kalash with coconut, mango leaves and marigolds"],
  mehendi_henna_hands: [745, 800, "Hands decorated with mehendi"],
  peacock_feathers: [656, 798, "Peacock feathers"],
  pink_gold_lotus: [595, 523, "A pink lotus"],
  rose_floral_bouquet: [775, 792, "A bouquet of roses"],
  shagun_thali_with_coconut_pan: [720, 718, "A shagun thali"],
  shehnai_tabla_instruments: [800, 594, "Shehnai and tabla"],
  sitar_floral_accent: [635, 747, "A sitar with flowers"],
  varmala_wedding_garlands: [696, 800, "Varmala wedding garlands"],
  wedding_rings_florals: [800, 532, "Wedding rings with flowers"],
  // Rose Velvet: the pink and ivory roses repainted deep red (design-assets/tools/red-roses.mjs)
  red_rose_crest_plaque: [1200, 692, ""],
  corner_red_rose_gold_frame: [566, 600, ""],
  red_rose_garland_swag: [739, 479, "A garland of red roses"],
  red_rose_bouquet: [775, 792, "A bouquet of red roses"],
  single_red_rose_drop: [240, 223, ""],
  single_red_rose_bud: [206, 240, ""],
  red_rose_petal: [239, 240, ""],
  red_rose_hanging_strands: [442, 1101, ""],
  wedding_rings_red_roses: [800, 532, "Wedding rings among red roses"],
  red_rose_mandala_crest: [799, 800, "A gold mandala crest with red roses"],
  red_rose_vine_lantern_corner: [383, 600, ""],
  red_curtain_welcome_arch: [1200, 689, "A welcome arch with red curtains"],
  red_rose_pillar_column: [173, 501, ""],
  red_rose_ribbon_banner: [900, 303, "A ribbon banner with red roses"],
  // corners, gates & single flowers
  corner_floral_gold_frame: [566, 600, ""],
  corner_gold_filigree_bracket: [478, 500, ""],
  corner_vine_hanging_lantern: [383, 600, ""],
  floral_gate_pillar_column: [173, 501, ""],
  hero_welcome_arch_gate: [1200, 689, "A welcome arch with pink curtains"],
  gate_frame: [672, 900, "A royal palace gate"],
  royal_red_dark_gold_wax_seal: [231, 420, "A red and dark-gold lotus wax seal with ribbons and a rose"],
  bridal_doli_palanquin: [700, 528, "A bridal doli (palanquin)"],
  decorated_wedding_home: [840, 793, "The family home decorated with marigold garlands, rangoli and diyas"],
  sangeet_wedding_dance: [700, 674, "The couple dancing at the sangeet"],
  vivah_vedi_ceremony_altar: [800, 671, "The vivah vedi with the sacred fire"],
  indian_wedding_bride_dulhan: [371, 801, "Illustration of an Indian bride (dulhan)"],
  indian_wedding_groom_dulha: [479, 800, "Illustration of an Indian groom (dulha)"],
  bride_symbol_maang_tikka_nath: [420, 399, "Maang tikka and nath"],
  groom_symbol_safa_kalgi: [420, 412, "Safa with kalgi"],
  modern_wedding_venue_glass_pavilion_terrace: [778, 494, "Watercolour of a garden wedding venue with a glass pavilion"],
  gate_door_left: [201, 626, ""],
  gate_door_right: [201, 626, ""],
  single_falling_rose_petal: [239, 240, ""],
  single_ivory_rose_bud_drop_asset: [206, 240, ""],
  single_marigold_flower_drop_asset: [240, 230, ""],
  single_mogra_jasmine_drop_asset: [240, 223, ""],
  single_pink_rose_drop_asset: [240, 223, ""],
} as const;

export type ArtName = keyof typeof art;

/** height ÷ width of an artwork */
export function artRatio(name: ArtName) {
  const [w, h] = art[name];
  return h / w;
}

/** a design's frame on the first screen: the same artwork, loaded first (see FirstPicture) */
export function FrameArt({ name, className = "" }: { name: ArtName; className?: string }) {
  const [w, h] = art[name];
  return <FirstPicture src={`/art/${name}.webp`} width={w} height={h} aria-hidden className={`pointer-events-none select-none ${className}`} />;
}

export default function Art({
  name,
  className,
  priority,
  decorative = true,
  sizes = "(min-width: 1024px) 400px, 50vw",
}: {
  name: ArtName;
  className?: string;
  priority?: boolean;
  decorative?: boolean;
  sizes?: string;
}) {
  const [w, h, alt] = art[name];
  return (
    <Image
      src={`/art/${name}.webp`}
      width={w}
      height={h}
      alt={decorative ? "" : alt}
      aria-hidden={decorative || undefined}
      priority={priority}
      sizes={sizes}
      // files are already compressed transparent WebP — serve as-is so the alpha channel is preserved
      unoptimized
      draggable={false}
      className={`pointer-events-none select-none ${className ?? ""}`}
    />
  );
}

/** Gold ornamental divider used under every heading. */
export function GoldDivider({ className }: { className?: string }) {
  return <Art name="gold_ornamental_dividers" sizes="320px" className={`gold-divider h-auto ${className ?? "w-64"}`} />;
}

/** Mirrored pair of corner ornaments for the top (or bottom) of a section. */
export function Corners({
  name,
  className = "w-28 sm:w-40 lg:w-48",
  bottom = false,
  swap = false,
}: {
  name: ArtName;
  className?: string;
  bottom?: boolean;
  /** mirror the artwork the other way round (left gets the flipped copy, right the original) */
  swap?: boolean;
}) {
  const plain = bottom ? "bottom-0 -scale-y-100" : "top-0";
  const flipped = bottom ? "bottom-0 -scale-100" : "top-0 -scale-x-100";
  return (
    <>
      <Art name={name} sizes="220px" className={`deco absolute left-0 -z-10 h-auto ${swap ? flipped : plain} ${className}`} />
      <Art name={name} sizes="220px" className={`deco absolute right-0 -z-10 h-auto ${swap ? plain : flipped} ${className}`} />
    </>
  );
}
