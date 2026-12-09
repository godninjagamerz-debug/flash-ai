/**
 * Image Generation Service — Local Prompt Engineering
 * 
 * Since we've removed all external API dependencies (Gemini, etc.),
 * this service now generates detailed, optimized image prompts that
 * users can copy and use with any image generation tool of their choice
 * (Midjourney, DALL-E, Stable Diffusion, Adobe Firefly, etc.).
 * 
 * Features:
 * - Generates detailed, structured prompts optimized for different models
 * - Supports style presets (photorealistic, artistic, anime, etc.)
 * - Includes negative prompts for better results
 * - Provides model-specific parameter recommendations
 * - No external API calls - runs entirely in-browser
 */

export interface ImagePromptOptions {
  prompt: string;
  style?: 'photorealistic' | 'artistic' | 'anime' | 'cinematic' | 'minimalist' | 'fantasy' | 'scifi' | 'architectural' | 'product' | 'portrait';
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' | '21:9' | '3:2' | '2:3';
  quality?: 'draft' | 'standard' | 'high' | 'ultra';
  negativePrompt?: string;
  seed?: number;
  model?: 'midjourney' | 'dalle3' | 'stable-diffusion' | 'firefly' | 'generic';
}

export interface GeneratedPrompt {
  positivePrompt: string;
  negativePrompt: string;
  parameters: Record<string, any>;
  modelRecommendations: Record<string, string>;
  copyReady: string;
}

/**
 * Generate a detailed, optimized image prompt from user input
 */
export async function generateImagePrompt(options: ImagePromptOptions): Promise<GeneratedPrompt> {
  const { prompt, style = 'photorealistic', aspectRatio = '1:1', quality = 'high', negativePrompt, model = 'generic', seed } = options;

  // Build style-specific modifiers
  const styleModifiers = getStyleModifiers(style);
  const qualityModifiers = getQualityModifiers(quality);
  const aspectRatioParam = getAspectRatioParam(aspectRatio, model);

  // Construct positive prompt
  const positiveParts = [
    prompt,
    styleModifiers.subject,
    styleModifiers.lighting,
    styleModifiers.composition,
    styleModifiers.color,
    styleModifiers.technique,
    qualityModifiers,
  ].filter(Boolean);

  const positivePrompt = positiveParts.join(', ');

  // Construct negative prompt
  const defaultNegative = getDefaultNegativePrompt(style);
  const combinedNegative = [defaultNegative, negativePrompt].filter(Boolean).join(', ');

  // Model-specific parameters
  const parameters = getModelParameters(model, aspectRatio, quality, seed);
  const modelRecommendations = getModelRecommendations(model, style, quality);

  // Create copy-ready version
  const copyReady = createCopyReadyPrompt(model, positivePrompt, combinedNegative, parameters);

  return {
    positivePrompt,
    negativePrompt: combinedNegative,
    parameters,
    modelRecommendations,
    copyReady,
  };
}

/**
 * Generate image prompt from text (legacy compatibility)
 */
export async function generateImageFromText(prompt: string): Promise<string> {
  const result = await generateImagePrompt({ prompt });
  return result.copyReady;
}

/**
 * Generate image prompt from existing image with text prompt (legacy compatibility)
 */
export async function generateImageFromImage(
  _imageBase64: string,
  _mimeType: 'image/png' | 'image/jpeg' | 'image/webp',
  prompt: string
): Promise<string> {
  const result = await generateImagePrompt({ 
    prompt: `Based on the reference image: ${prompt}`,
    style: 'photorealistic'
  });
  return result.copyReady;
}

/**
 * Check if a prompt is requesting image generation
 */
export function isImageGenerationRequest(prompt: string): boolean {
  const keywords = [
    'generate image',
    'create image',
    'make image',
    'draw',
    'paint',
    'illustrate',
    'design',
    'picture of',
    'show me',
    'visualize',
    'render',
    'generate a picture',
    'create a picture',
    'make a picture',
    'draw me',
    'paint me',
    'illustration of',
    'artwork of',
    'concept art',
    'sketch',
  ];

  const lowerPrompt = prompt.toLowerCase();
  return keywords.some((keyword) => lowerPrompt.includes(keyword));
}

/**
 * Get available style presets
 */
export function getAvailableStyles(): Array<{ id: string; name: string; description: string }> {
  return [
    { id: 'photorealistic', name: 'Photorealistic', description: 'Ultra-realistic photography style' },
    { id: 'cinematic', name: 'Cinematic', description: 'Movie-like lighting and composition' },
    { id: 'artistic', name: 'Artistic', description: 'Expressive, painterly style' },
    { id: 'anime', name: 'Anime/Manga', description: 'Japanese animation style' },
    { id: 'minimalist', name: 'Minimalist', description: 'Clean, simple, essential forms' },
    { id: 'fantasy', name: 'Fantasy', description: 'Magical, ethereal worlds' },
    { id: 'scifi', name: 'Sci-Fi', description: 'Futuristic, technological aesthetic' },
    { id: 'architectural', name: 'Architectural', description: 'Buildings, spaces, structures' },
    { id: 'product', name: 'Product Photography', description: 'Commercial product shots' },
    { id: 'portrait', name: 'Portrait', description: 'Character and people focused' },
  ];
}

/**
 * Get available models for recommendations
 */
export function getAvailableModels(): Array<{ id: string; name: string; description: string }> {
  return [
    { id: 'midjourney', name: 'Midjourney v6', description: 'Best for artistic, creative images' },
    { id: 'dalle3', name: 'DALL-E 3', description: 'Excellent prompt adherence, text rendering' },
    { id: 'stable-diffusion', name: 'Stable Diffusion XL', description: 'Open source, highly customizable' },
    { id: 'firefly', name: 'Adobe Firefly', description: 'Commercial safe, design-focused' },
    { id: 'generic', name: 'Generic/Universal', description: 'Works with most models' },
  ];
}

// ============================================
// INTERNAL HELPER FUNCTIONS
// ============================================

function getStyleModifiers(style: string) {
  const styles: Record<string, { subject: string; lighting: string; composition: string; color: string; technique: string }> = {
    photorealistic: {
      subject: 'hyperrealistic, 8k resolution, highly detailed, sharp focus, professional photography',
      lighting: 'natural lighting, golden hour, soft shadows, volumetric lighting, ray tracing',
      composition: 'rule of thirds, balanced composition, depth of field, bokeh',
      color: 'accurate colors, high dynamic range, true-to-life tones',
      technique: 'DSLR quality, full frame sensor, 85mm lens, f/1.8 aperture',
    },
    cinematic: {
      subject: 'cinematic composition, film still, movie frame, epic scale',
      lighting: 'cinematic lighting, dramatic shadows, rim lighting, volumetric fog, god rays',
      composition: 'anamorphic lens flare, letterbox format, dynamic camera angle, storytelling composition',
      color: 'color graded, teal and orange, muted tones, film emulsion look',
      technique: 'shot on ARRI Alexa, anamorphic lenses, 2.39:1 aspect ratio, film grain',
    },
    artistic: {
      subject: 'masterpiece, expressive brushwork, artistic interpretation, emotional depth',
      lighting: 'dramatic chiaroscuro, artistic lighting, painterly illumination',
      composition: 'dynamic composition, golden ratio, visual hierarchy, focal point',
      color: 'rich color palette, harmonious colors, expressive color theory',
      technique: 'oil painting style, impasto texture, visible brushstrokes, gallery quality',
    },
    anime: {
      subject: 'anime style, manga aesthetic, cel shaded, clean line art',
      lighting: 'anime lighting, dramatic highlights, soft gradients, bloom effects',
      composition: 'dynamic anime composition, speed lines, impact frames, cinematic framing',
      color: 'vibrant anime colors, cel shading, gradient maps, saturated palette',
      technique: 'key animation quality, studio Ghibli style, Makoto Shinkai lighting, 4k anime',
    },
    minimalist: {
      subject: 'minimalist design, clean lines, essential forms, negative space',
      lighting: 'soft even lighting, subtle shadows, calm illumination',
      composition: 'centered composition, symmetrical balance, ample negative space',
      color: 'monochromatic palette, muted tones, restricted color scheme',
      technique: 'vector art style, flat design, geometric precision, bauhaus influence',
    },
    fantasy: {
      subject: 'fantasy art, magical atmosphere, ethereal beings, enchanted realms',
      lighting: 'magical glow, bioluminescence, moonlit atmosphere, particle effects',
      composition: 'epic fantasy composition, vast landscapes, mystical focal points',
      color: 'fantasy color palette, iridescent tones, magical auras, prismatic colors',
      technique: 'digital fantasy art, concept art quality, ArtStation trending, Greg Rutkowski style',
    },
    scifi: {
      subject: 'sci-fi concept art, futuristic technology, cyberpunk aesthetic, advanced civilization',
      lighting: 'neon lighting, holographic displays, volumetric light, rim lighting, cyberpunk glow',
      composition: 'futuristic architecture, mega structures, urban density, vertical cities',
      color: 'neon color palette, cyan and magenta, electric blues, synthetic colors',
      technique: 'unreal engine 5 render, octane render, ray tracing, 8k, sci-fi matte painting',
    },
    architectural: {
      subject: 'architectural photography, building design, structural elegance, spatial harmony',
      lighting: 'architectural lighting, natural light flooding, shadow play, ambient occlusion',
      composition: 'architectural perspective, leading lines, geometric patterns, spatial depth',
      color: 'material honesty, concrete textures, glass reflections, warm wood tones',
      technique: 'architectural visualization, ArchDaily style, large format photography, tilt-shift lens',
    },
    product: {
      subject: 'product photography, commercial quality, studio lighting, hero shot',
      lighting: 'professional studio lighting, softbox, rim light, gradient background, reflection control',
      composition: 'clean product focus, minimal background, hero angle, brand-forward',
      color: 'accurate product colors, brand color palette, clean whites, true materials',
      technique: 'macro photography, focus stacking, 100mm macro lens, tethered capture',
    },
    portrait: {
      subject: 'portrait photography, character study, expressive eyes, emotional connection',
      lighting: 'portrait lighting, Rembrandt lighting, catchlights, soft wrap-around light',
      composition: 'eye-level perspective, shallow depth of field, intimate framing',
      color: 'natural skin tones, color harmony, subtle color grading',
      technique: '85mm portrait lens, f/1.4, eye autofocus, high resolution sensor',
    },
  };
  return styles[style] || styles.photorealistic;
}

function getQualityModifiers(quality: string): string {
  const qualities: Record<string, string> = {
    draft: 'quick sketch, rough draft, concept stage',
    standard: 'good quality, detailed, well composed',
    high: 'high quality, highly detailed, professional, refined, polished',
    ultra: 'ultra high quality, masterpiece, best quality, extremely detailed, 8k, 16k, photorealistic, award winning',
  };
  return qualities[quality] || qualities.high;
}

function getAspectRatioParam(aspectRatio: string, model: string): string {
  const ratios: Record<string, Record<string, string>> = {
    midjourney: {
      '1:1': '--ar 1:1',
      '16:9': '--ar 16:9',
      '9:16': '--ar 9:16',
      '4:3': '--ar 4:3',
      '3:4': '--ar 3:4',
      '21:9': '--ar 21:9',
      '3:2': '--ar 3:2',
      '2:3': '--ar 2:3',
    },
    dalle3: {
      '1:1': 'square',
      '16:9': 'landscape',
      '9:16': 'portrait',
    },
    'stable-diffusion': {
      '1:1': '--width 1024 --height 1024',
      '16:9': '--width 1344 --height 768',
      '9:16': '--width 768 --height 1344',
      '4:3': '--width 1152 --height 896',
      '3:4': '--width 896 --height 1152',
      '21:9': '--width 1536 --height 640',
      '3:2': '--width 1216 --height 832',
      '2:3': '--width 832 --height 1216',
    },
  };
  return ratios[model]?.[aspectRatio] || ratios['midjourney']?.[aspectRatio] || '';
}

function getDefaultNegativePrompt(style: string): string {
  const base = 'ugly, deformed, blurry, low quality, distorted, mutated, extra limbs, missing limbs, watermark, text, signature, username, error, glitch, artifacts, noise, grain, oversaturated, underexposed, overexposed, bad anatomy, bad proportions, cropped, out of frame';
  
  const styleSpecific: Record<string, string> = {
    photorealistic: 'cartoon, illustration, painting, drawing, anime, 3d render, cgi, fake, plastic, doll-like',
    cinematic: 'amateur, snapshot, phone photo, flat lighting, boring composition',
    artistic: 'photorealistic, photograph, photo, realistic, 3d, cgi, render',
    anime: 'photorealistic, realistic, photo, 3d render, western cartoon, ugly anatomy',
    minimalist: 'cluttered, busy, complex, detailed, ornate, decorative, maximalist',
    fantasy: 'modern, contemporary, realistic, mundane, boring, ordinary',
    scifi: 'fantasy, medieval, ancient, primitive, organic, natural, low-tech',
    architectural: 'people, crowds, furniture clutter, messy, interior decor',
    product: 'background clutter, lifestyle context, hands, people, watermarks, logos',
    portrait: 'full body, wide angle, distorted features, cartoon, illustration, painting',
  };
  
  return `${base}, ${styleSpecific[style] || ''}`;
}

function getModelParameters(model: string, aspectRatio: string, quality: string, seed?: number): Record<string, any> {
  const baseParams: Record<string, any> = {};
  
  switch (model) {
    case 'midjourney':
      baseParams['--ar'] = aspectRatio;
      baseParams['--v'] = '6.0';
      baseParams['--stylize'] = quality === 'ultra' ? '1000' : quality === 'high' ? '750' : '500';
      baseParams['--quality'] = quality === 'ultra' ? '2' : quality === 'high' ? '1' : '.5';
      if (seed) baseParams['--seed'] = seed;
      break;
    case 'dalle3':
      baseParams.size = aspectRatio === '1:1' ? '1024x1024' : aspectRatio === '16:9' ? '1792x1024' : '1024x1792';
      baseParams.quality = quality === 'ultra' ? 'hd' : 'standard';
      baseParams.style = 'vivid';
      break;
    case 'stable-diffusion':
      const [w, h] = getAspectRatioParam(aspectRatio, model).match(/\d+/g) || ['1024', '1024'];
      baseParams.width = parseInt(w);
      baseParams.height = parseInt(h);
      baseParams.steps = quality === 'ultra' ? 50 : quality === 'high' ? 30 : 20;
      baseParams.cfg_scale = 7;
      baseParams.sampler = 'DPM++ 2M Karras';
      if (seed) baseParams.seed = seed;
      break;
    case 'firefly':
      baseParams.aspectRatio = aspectRatio;
      baseParams.quality = quality === 'ultra' ? 'high' : 'standard';
      break;
    default:
      baseParams.aspectRatio = aspectRatio;
      baseParams.quality = quality;
  }
  
  return baseParams;
}

function getModelRecommendations(model: string, style: string, quality: string): Record<string, string> {
  const recommendations: Record<string, Record<string, string>> = {
    midjourney: {
      photorealistic: 'Use --style raw for maximum realism. Add --q 2 for quality.',
      cinematic: 'Use --ar 21:9 for cinematic aspect. Add --stylize 1000.',
      artistic: 'Great for artistic styles. Try --stylize 750 --chaos 30.',
      anime: 'Use --niji 6 for anime-specific model.',
    },
    dalle3: {
      photorealistic: 'Excellent prompt adherence. Be very specific in prompt.',
      cinematic: 'Describe camera angles and lighting in detail.',
      artistic: 'Describe art style, medium, and technique precisely.',
      anime: 'Specify anime style (shonen, shojo, seinen, studio).',
    },
    'stable-diffusion': {
      photorealistic: 'Use Realistic Vision or Juggernaut XL checkpoint. Add (photorealistic:1.3).',
      cinematic: 'Use cinematic checkpoints. Add film grain, anamorphic lens.',
      artistic: 'Use artistic checkpoints. Adjust CFG scale 5-9.',
      anime: 'Use anime-specific checkpoints (Anything V5, CounterfeitXL).',
    },
    firefly: {
      photorealistic: 'Use Photo mode. Enable Content Credentials.',
      cinematic: 'Use Cinematic style reference.',
      artistic: 'Use Art style reference. Commercial safe.',
      anime: 'Use Illustration mode with anime reference.',
    },
  };
  
  return recommendations[model]?.[style] || recommendations[model]?.photorealistic || 'Use detailed, specific prompts for best results.';
}

function createCopyReadyPrompt(model: string, positive: string, negative: string, params: Record<string, any>): string {
  let output = '';
  
  switch (model) {
    case 'midjourney': {
      const paramStr = Object.entries(params)
        .map(([k, v]) => `${k} ${v}`)
        .join(' ');
      output = `/imagine prompt: ${positive} ${paramStr}`;
      if (negative) output += ` --no ${negative.split(', ').join(', ')}`;
      break;
    }
    case 'dalle3': {
      output = `Prompt for DALL-E 3:\n${positive}`;
      if (negative) output += `\n\nNegative: ${negative}`;
      const paramStr = Object.entries(params).map(([k, v]) => `${k}: ${v}`).join(', ');
      output += `\nParameters: ${paramStr}`;
      break;
    }
    case 'stable-diffusion': {
      output = `Positive Prompt:\n${positive}\n\nNegative Prompt:\n${negative}\n\nParameters:`;
      Object.entries(params).forEach(([k, v]) => {
        output += `\n  ${k}: ${v}`;
      });
      break;
    }
    case 'firefly': {
      output = `Adobe Firefly Prompt:\n${positive}`;
      if (negative) output += `\n\nExclude: ${negative}`;
      break;
    }
    default: {
      output = `Universal Image Prompt:\n\n${positive}\n\nNegative Prompt:\n${negative}\n\nRecommended Parameters:`;
      Object.entries(params).forEach(([k, v]) => {
        output += `\n  ${k}: ${v}`;
      });
    }
  }
  
  return output;
}