// Brand presets as data. Source: brand/reformation-style-guide.md.
// To add a brand, add an entry with the same shape. {placeholders} are filled by app.js.
window.BRANDS = {
  reformation: {
    name: 'Reformation',
    tagline: 'Effortless, sexy, cool-girl clothes that happen to be sustainable.',
    mood: ['effortless', 'sun-warmed', 'feminine', 'confident', 'undone', 'vintage-modern', 'golden hour'],
    palette: [
      { name: 'Ecru', hex: '#F2F0EC' }, { name: 'Sand', hex: '#E6DFD5' },
      { name: 'Black', hex: '#000000' }, { name: 'Forest', hex: '#295135' },
    ],
    rules: {
      'Background': 'Seamless warm off-white studio sweep, no props',
      'Lighting': 'Large soft front-side key, gentle fill, soft shadow at the feet',
      'Color': 'True-to-fabric, slightly warm whites, real skin texture',
      'Framing': 'Vertical 4:5, full length hero, 3/4, back, detail',
      'Pose': 'Relaxed, weight on one hip, hand touching strap or hair',
      'In-situ': 'LA street, golden hour, 35mm Portra film look',
    },
    defaults: {
      model: { age: '27', ethnicity: 'mixed-race', body: 'slim build, realistic proportions', hair: 'brown', shoes: 'simple tan leather loafers', top: 'a plain fitted white cotton t-shirt, tucked in' },
      products: [
        { name: 'Cynthia High Rise Straight Jeans', kind: 'bottom', url: 'https://www.thereformation.com/products/cynthia-high-rise-straight-jeans/1302791PRY.html',
          desc: 'Reformation Cynthia high rise straight leg jeans in a mid-blue vintage wash denim, five-pocket style, metal button fly, full-length straight leg that grazes the ankle' },
        { name: 'Camille Shoulder Bag', kind: 'bag', url: 'https://www.thereformation.com/products/camille-shoulder-bag/1319117.html',
          desc: 'Reformation Camille small leather shoulder bag in smooth black leather, soft rounded baguette shape, short adjustable shoulder strap, minimal gold hardware' },
      ],
    },
    shots: {
      hero: { label: 'PDP hero, full length', aspect: '4x5', prompt:
`Full-length e-commerce product photo for Reformation. {MODEL}. She wears {TOP}, {P1} and carries {P2} on her right shoulder, with {SHOES} and thin gold hoop earrings. Relaxed casual pose, weight on one hip, one knee softly bent, hand lightly touching the strap, soft confident expression looking slightly off camera. Seamless warm off-white studio background, large soft diffused front-side key light, gentle fill, very soft shadow at her feet. True-to-life fabric color and texture, realistic skin with pores, sharp focus head to toe, shot on 85mm lens at f/8, vertical 4:5, centered, small headroom.` },
      threeq: { label: 'PDP 3/4 crop', aspect: '4x5', prompt:
`Three-quarter length e-commerce product photo for Reformation, framed from head to mid-thigh. {MODEL}. She wears {TOP} and {P1}, with {P2} on her shoulder. Mid-step, relaxed, one hand in her hair, soft smile. Seamless warm off-white studio background, large soft diffused light, true-to-life color, realistic skin, sharp, 85mm, vertical 4:5.` },
      back: { label: 'PDP back view', aspect: '4x5', prompt:
`Full-length back view e-commerce product photo for Reformation. {MODEL}, seen from behind, head turned slightly over her shoulder. She wears {TOP} and {P1}, carrying {P2} on her shoulder, with {SHOES}. Relaxed stance. Seamless warm off-white studio background, soft diffused light, very soft shadow at her feet, true-to-life color, sharp, 85mm, vertical 4:5.` },
      detail: { label: 'Detail close-up', aspect: '4x5', prompt:
`Close-up e-commerce detail shot for Reformation, cropped from waist to mid-thigh, showing {P2} resting at her hip against {P1}, her hand lightly holding the strap. Warm off-white studio background, soft diffused light, true-to-life color, visible denim weave and leather grain, crisp hardware, ultra sharp, vertical 4:5.` },
      insitu: { label: 'In-situ campaign (bonus)', aspect: '4x5', prompt:
`Candid editorial fashion photograph for Reformation. {MODEL}, wearing {TOP}, {P1} and {SHOES}, with {P2} on her shoulder, {SETTING}. Golden hour warm natural sunlight, soft side light, dappled shadows. Shot on 35mm film, Kodak Portra 400 tones, gentle grain, creamy highlights, slightly lifted blacks, warm and faded. Effortless, real, unposed, vertical 4:5, products clearly visible and true to color.` },
    },
    settings: [
      'walking mid-step on a sunny Los Angeles sidewalk past a pastel stucco wall with palm tree shadows',
      'sitting on a New York brownstone stoop holding an iced coffee',
      'leaning on a whitewashed wall on a Mediterranean seaside terrace',
      'laughing in a sunlit apartment with wooden floors and linen curtains',
    ],
    model: 'A {AGE}-year-old {ETHNICITY} woman with natural, approachable beauty, {BODY}, lived-in loose wavy {HAIR} hair, minimal dewy no-makeup makeup, light freckles, soft brushed brows',
    editPrompt: 'Replace the masked area with {DESC}, matching the reference image exactly: same color, same material texture, same seams, stitching and hardware, correct real-world size relative to the woman\'s body, natural drape and fit with realistic folds, lit by the same light as the rest of the photo, consistent shadows.',
    negative: 'plastic skin, airbrushed, waxy, overly glossy, extra fingers, deformed hands, fused fingers, distorted limbs, warped bag, wrong bag size, oversized bag, floating strap, melted fabric, fabric merging with skin, wrong logo, garbled text, fake brand logo, watermark, heavy makeup, contouring, salon blowout, runway pose, stiff pose, wide-angle distortion, harsh flash, hard shadows, neon colors, oversaturated, HDR, teal-orange grading, busy background, props in studio shot, blurry, low resolution, jpeg artifacts, mannequin, cartoon, 3d render',
    qa: [
      'Product color matches the product page photo side by side',
      'Bag size realistic vs. hand and torso; jeans length and hem match',
      'Hands, feet, straps, buttons all clean (5 fingers)',
      'Background is warm off-white seamless (PDP) or sunlit real place (in-situ)',
      'Could sit next to the real images on the product page',
    ],
  },
};
