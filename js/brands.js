// Brand presets as data. Source: brand/reformation-style-guide.md.
// To add a brand, add an entry with the same shape. {placeholders} are filled by app.js.
window.BRANDS = {
  reformation: {
    name: 'Reformation',
    tagline: 'Effortless, sexy, cool-girl clothes that happen to be sustainable.',
    mood: ['effortless', 'sun-warmed', 'feminine', 'confident', 'undone', 'vintage-modern', 'golden hour'],
    palette: [
      { name: 'Studio gray', hex: '#E0E2DF' }, { name: 'Taupe', hex: '#BAADA5' },
      { name: 'Navy', hex: '#17283A' }, { name: 'Black', hex: '#000000' },
    ],
    // Brand style references (cropped from brand/asset_gallery, caption text removed). Auto-loaded when served over http.
    styleRefs: ['brand/style_refs/cynthia_waist_thigh.jpg', 'brand/style_refs/cynthia_hem_heels.jpg'],
    rules: {
      'Background': 'Seamless cool pale gray studio sweep (#E0E2DF), no props',
      'Lighting': 'Large soft front-side key, gentle fill, soft shadow at the feet',
      'Color': 'True-to-fabric, slightly warm whites, real skin texture',
      'Framing': 'Vertical 4:5: full-length hero, waist-to-thigh crop (head out of frame), back, detail',
      'Pose': 'Relaxed, weight on one hip, hand touching strap or hair',
      'In-situ': 'Warm plywood room with blue patterned rug, direct gaze; or LA street at golden hour, 35mm film',
    },
    defaults: {
      model: { age: '27', ethnicity: 'mixed-race', body: 'slim build, realistic proportions', hair: 'brown', shoes: 'Reformation gold floral jacquard pointed-toe kitten-heel mules (style 1321049), olive-gold woven jacquard upper with a tonal floral pattern, low slim kitten heel, backless mule', top: 'a fitted heather gray cotton top, tucked in' },
      products: [
        { name: 'Cynthia High Rise Straight Long Jeans, Lanier', kind: 'bottom', url: 'https://www.thereformation.com/products/cynthia-high-rise-straight-long-jeans/1307097IER.html',
          desc: 'Reformation Cynthia high rise straight long jeans in Lanier, a mid-blue vintage wash rigid denim, five-pocket style, metal button fly, long full-length straight leg that pools slightly over the shoe' },
        { name: 'Camille Shoulder Bag', kind: 'bag', url: 'https://www.thereformation.com/products/camille-shoulder-bag/1319117.html',
          desc: 'Reformation Camille small leather shoulder bag in smooth black leather, soft rounded baguette shape, short adjustable shoulder strap, minimal gold hardware' },
      ],
    },
    shots: {
      hero: { label: 'PDP hero, full length', aspect: '4x5', prompt:
`Full-length e-commerce product photo for Reformation. {MODEL}. She wears {TOP}, {P1} and carries {P2} on her right shoulder, with {SHOES} and thin gold hoop earrings. Relaxed casual pose, weight on one hip, one knee softly bent, hand lightly touching the strap, soft confident expression looking slightly off camera. Seamless cool pale gray studio background (#E0E2DF), large soft diffused front-side key light, gentle fill, very soft shadow at her feet. True-to-life fabric color and texture, realistic skin with pores, sharp focus head to toe, shot on 85mm lens at f/8, vertical 4:5, centered, small headroom.` },
      threeq: { label: 'PDP waist-to-thigh crop', aspect: '4x5', prompt:
`Cropped e-commerce product photo for Reformation, framed from just below the chin to mid-thigh, head out of frame. {MODEL}. She wears {TOP} tucked into {P1}, with {P2} on her shoulder, one hand casually in the front jeans pocket. Relaxed stance, weight on one hip. Seamless cool pale gray studio background (#E0E2DF), large soft diffused light, true-to-life denim color and texture, sharp, 85mm, vertical 4:5.` },
      back: { label: 'PDP back view', aspect: '4x5', prompt:
`Full-length back view e-commerce product photo for Reformation. {MODEL}, seen from behind, head turned slightly over her shoulder. She wears {TOP} and {P1}, carrying {P2} on her shoulder, with {SHOES}. Relaxed stance. Seamless cool pale gray studio background (#E0E2DF), soft diffused light, very soft shadow at her feet, true-to-life color, sharp, 85mm, vertical 4:5.` },
      detail: { label: 'Detail close-up', aspect: '4x5', prompt:
`Close-up e-commerce detail shot for Reformation, cropped from waist to mid-thigh, showing {P2} resting at her hip against {P1}, her hand lightly holding the strap. Cool pale gray studio background, soft diffused light, true-to-life color, visible denim weave and leather grain, crisp hardware, ultra sharp, vertical 4:5.` },
      insitu: { label: 'In-situ campaign (bonus)', aspect: '4x5', prompt:
`Candid editorial fashion photograph for Reformation. {MODEL}, wearing {TOP}, {P1} and {SHOES}, with {P2} on her shoulder, {SETTING}. Golden hour warm natural sunlight, soft side light, dappled shadows. Shot on 35mm film, Kodak Portra 400 tones, gentle grain, creamy highlights, slightly lifted blacks, warm and faded. Effortless, real, unposed, vertical 4:5, products clearly visible and true to color.` },
    },
    settings: [
      'standing in a warm plywood-paneled room on a blue patterned rug, looking directly at the camera',
      'walking mid-step on a sunny Los Angeles sidewalk past a pastel stucco wall with palm tree shadows',
      'sitting on a New York brownstone stoop holding an iced coffee',
      'leaning on a whitewashed wall on a Mediterranean seaside terrace',
      'laughing in a sunlit apartment with wooden floors and linen curtains',
    ],
    characterSheet: `Professional fashion casting character sheet for Reformation, one image, clean layout on a seamless cool pale gray studio background (#E0E2DF). Left third: a large head-and-shoulders portrait of the woman, facing camera, soft neutral expression. Right two thirds: three full-body views of the same woman side by side, front view, side profile and back view, standing relaxed, feet visible. {MODEL}. In every view she wears {TOP}, {P1} and {SHOES}. Identical face, hair, body and outfit across all views. Soft even diffused studio light, true-to-life color, realistic skin with pores, ultra sharp, no text, no labels.`,
    sheetPrefix: 'Reference: the character reference image is a character sheet of this exact woman. Take her face from the large portrait and her body proportions from the full-body views. Keep her exactly as shown. ',
    model: 'A {AGE}-year-old {ETHNICITY} woman with natural, approachable beauty, {BODY}, lived-in loose wavy {HAIR} hair, minimal dewy no-makeup makeup, light freckles, soft brushed brows',
    editPrompt: 'Replace the masked area with {DESC}, matching the reference image exactly: same color, same material texture, same seams, stitching and hardware, correct real-world size relative to the woman\'s body, natural drape and fit with realistic folds, lit by the same light as the rest of the photo, consistent shadows.',
    negative: 'plastic skin, airbrushed, waxy, overly glossy, extra fingers, deformed hands, fused fingers, distorted limbs, warped bag, wrong bag size, oversized bag, floating strap, melted fabric, fabric merging with skin, wrong logo, garbled text, fake brand logo, watermark, heavy makeup, contouring, salon blowout, runway pose, stiff pose, wide-angle distortion, harsh flash, hard shadows, neon colors, oversaturated, HDR, teal-orange grading, busy background, props in studio shot, blurry, low resolution, jpeg artifacts, mannequin, cartoon, 3d render',
    qa: [
      'Product color matches the product page photo side by side',
      'Bag size realistic vs. hand and torso; jeans length and hem match',
      'Hands, feet, straps, buttons all clean (5 fingers)',
      'Background is cool pale gray seamless (PDP) or a warm real place (in-situ)',
      'Could sit next to the real images on the product page',
    ],
  },
};
