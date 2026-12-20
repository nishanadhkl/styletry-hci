import PairingChoice from '../components/PairingChoice';
import { placement, photoGuides, photoFit } from '../components/garments';
import MannequinControls from '../components/MannequinControls';
import { defaults, drawLiveFrame, LiveAdjustments } from '../components/LivePreview';
import { useState, useRef, useEffect, useContext, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { productAPI, variantAPI } from '../services/api';
import MediaControls from '../components/MediaControls';
import { usePosePreview } from '../hooks/usePosePreview';

const SHAPE_CONFIGS = {
  slim:    { scaleX: 0.92, label: 'Slim',    color: '#dbeafe', textColor: '#1e40af' },
  regular: { scaleX: 1,    label: 'Regular', color: '#dcfce7', textColor: '#166534' },
  plus:    { scaleX: 1.12, label: 'Plus',    color: '#fce7f3', textColor: '#9d174d' },
};

const GENDER_CONFIGS = {
  female: { label: 'Female', icon: '👩', image: '/models/female.png', modelWidth: 0.68, yOffset: 16 },
  male: {
    label: 'Male',
    icon: '👨',
    image: '/models/male.png',
    modelWidth: 0.64,
    yOffset: 10,
    sourceCrop: { x: 1340, y: 80, w: 1320, h: 3820 },
  },
};

const CANVAS_W = 400;
const CANVAS_H = 600;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getGarmentType = (product) => {
  const classify = (text) => {
    if (/(dress|gown|kurti|saree|jumpsuit|romper|one[ -]?piece)/.test(text)) return 'dress';
    if (/(skirt|skirts|lehenga)/.test(text)) return 'skirt';
    if (/(palazzo|pant|pants|jean|jeans|trouser|trousers|bottom|shorts|jogger|cargo)/.test(text)) return 'bottom';
    if (/(jacket|coat|blazer|cardigan)/.test(text)) return 'jacket';
    if (/(shirt|tshirt|t-shirt|tee|top|blouse|cami|camisole|kurta|hoodie|sweater)/.test(text)) return 'top';
    return null;
  };

  const primaryType = classify(`${product?.name || ''} ${product?.category || ''}`.toLowerCase());
  if (primaryType) return primaryType;

  const descriptionType = classify(`${product?.description || ''}`.toLowerCase());
  if (descriptionType) return descriptionType;
  return 'top';
};

const getResponseList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  return [];
};

const normalizeText = (value) => `${value || ''}`.toLowerCase();

const inferGender = (item) => {
  const text = normalizeText(`${item?.name} ${item?.category} ${item?.description}`);
  if (/(women|woman|female|ladies|girl|girls)/.test(text)) return 'female';
  if (/(men|man|male|boys|boy)/.test(text)) return 'male';
  return 'unisex';
};

const isBottomProduct = (item) => ['bottom', 'skirt'].includes(getGarmentType(item));
const isSkirtProduct = (item) => getGarmentType(item) === 'skirt';
const isLowerGarmentType = (type) => type === 'bottom' || type === 'skirt';
const isTopProduct = (item) => {
  const type = getGarmentType(item);
  return type === 'top' || type === 'jacket';
};

const getRecommendationLabel = (type, selectedGender) => {
  if (!type) return 'matching items';
  if (type === 'skirt') return 'skirts';
  if (type === 'bottom') {
    return selectedGender === 'female' ? 'skirts or bottoms' : 'pants, jeans, or trousers';
  }
  return selectedGender === 'female' ? 'tops, t-shirts, or cami' : 'shirts, t-shirts, or jackets';
};

const colorFamily = (color) => {
  const value = normalizeText(color);
  if (/black/.test(value)) return 'black';
  if (/white|cream|ivory/.test(value)) return 'white';
  if (/blue|denim|navy/.test(value)) return 'blue';
  if (/gray|grey|silver/.test(value)) return 'grey';
  if (/beige|khaki|brown|tan/.test(value)) return 'earth';
  if (/red|maroon|pink/.test(value)) return 'warm';
  if (/green|olive/.test(value)) return 'green';
  return 'neutral';
};

const scoreBottomMatch = (selectedVariant, bottom) => {
  const selectedColor = colorFamily(selectedVariant?.color);
  const bottomColor = colorFamily(bottom?.variant?.color);
  const preferred = {
    white: ['black', 'blue', 'grey', 'earth'],
    black: ['blue', 'grey', 'white', 'earth'],
    blue: ['white', 'black', 'grey', 'earth'],
    grey: ['black', 'white', 'blue'],
    earth: ['white', 'black', 'blue', 'green'],
    warm: ['black', 'white', 'blue'],
    green: ['white', 'black', 'earth'],
    neutral: ['black', 'blue', 'grey'],
  };

  const rules = [['Complementary garment', 60]];
  if (preferred[selectedColor]?.includes(bottomColor)) rules.push(['Preferred color pairing', 25]);
  if (bottom.variant.imageUrl || bottom.product.imageUrl) rules.push(['Preview image', 10]);
  if (bottom.product.active !== false) rules.push(['Active listing', 5]);
  return {
    score: rules.reduce((sum, [, points]) => sum + points, 0),
    explanation: rules.map(([name, points]) => name + ' +' + points).join(' · '),
  };
};

const getBottomPreviewFit = (gender = 'female') => {
  const width = gender === 'male' ? 138 : 126;
  const height = gender === 'male' ? 250 : 235;
  const y = gender === 'male' ? 285 : 305;
  return {
    pos: { x: Math.round((CANVAS_W - width) / 2), y },
    size: { w: width, h: height },
  };
};

const getQuickPreviewFit = (bodyShape, product, clothingImg, gender = 'female') => {
  const preset = placement(clothingImg);
  if (preset) {
    const width = Math.round(preset.width * SHAPE_CONFIGS[bodyShape].scaleX);
    return {
      pos: { x: Math.round((CANVAS_W - width) / 2), y: preset.y },
      size: { w: width, h: preset.height },
    };
  }
  const garmentType = getGarmentType(product);
  if (isLowerGarmentType(garmentType)) return getBottomPreviewFit(gender);
  const imageRatio = clothingImg?.naturalWidth ? clothingImg.naturalHeight / clothingImg.naturalWidth : 0.82;
  const femaleWidth = 168;
  const maleWidth = 174;
  const shapeWidth = gender === 'male' ? maleWidth : femaleWidth;

  let width = shapeWidth;
  let y = gender === 'male' ? 132 : 155;
  let height = width * imageRatio;

  if (garmentType === 'top') {
    height = clamp(height, gender === 'male' ? 138 : 132, gender === 'male' ? 178 : 168);
  } else if (garmentType === 'jacket') {
    width += 14;
    height = clamp(width * imageRatio, gender === 'male' ? 155 : 150, gender === 'male' ? 220 : 210);
    y = gender === 'male' ? 126 : 150;
  } else if (garmentType === 'dress') {
    width += 6;
    height = clamp(width * imageRatio, 230, 345);
    y = 150;
  }

  return {
    pos: { x: Math.round((CANVAS_W - width) / 2), y: Math.round(y) },
    size: { w: Math.round(width), h: Math.round(height) },
  };
};

export default function TryOn() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { product, variant } = location.state || {};

  const [guides, setGuides] = useState(null);
  const canvasRef = useRef(null);
  const [adjustment, setAdjustment] = useState(defaults);
  const videoRef = useRef(null);
  const modelImgRef = useRef(null);
  const clothingImgRef = useRef(null);
  const bottomImgRef = useRef(null);
  const [gender, setGender] = useState('female');
  const [bodyShape, setBodyShape] = useState('regular');
  const [clothingPos, setClothingPos] = useState({ x: 130, y: 160 });
  const [clothingSize, setClothingSize] = useState({ w: 140, h: 155 });
  const [opacity, setOpacity] = useState(0.92);
  const [isDragging, setIsDragging] = useState(false);
  const [activeLayer, setActiveLayer] = useState('top');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [modelLoaded, setModelLoaded] = useState(false);
  const [clothingLoaded, setClothingLoaded] = useState(false);
  const [bottomLoaded, setBottomLoaded] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [selectedBottom, setSelectedBottom] = useState(null);
  const [bottomPos, setBottomPos] = useState(getBottomPreviewFit('female').pos);
  const [bottomSize, setBottomSize] = useState(getBottomPreviewFit('female').size);
  const { mode, photo: uploadedPhoto, status: poseStatus, changeMode } =
    usePosePreview(videoRef, canvasRef, handlePose, message => showToast(message, 'error'));
  const [toast, setToast] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);

  const clothingImage = variant?.imageUrl || product?.imageUrl || '';
  const bottomImage = selectedBottom?.variant?.imageUrl || selectedBottom?.product?.imageUrl || '';
  const selectedProductType = getGarmentType(product);
  const productGender = inferGender(product);
  const recommendationGender = productGender === 'unisex' ? gender : productGender;
  const recommendationType = selectedProductType === 'dress'
    ? null
    : ['bottom', 'skirt'].includes(selectedProductType)
      ? 'top'
      : recommendationGender === 'female'
        ? 'skirt'
        : 'bottom';
  const recommendationLabel = getRecommendationLabel(recommendationType, recommendationGender);
  const genderOptions = productGender === 'male' || productGender === 'female'
    ? [[productGender, GENDER_CONFIGS[productGender]]]
    : Object.entries(GENDER_CONFIGS);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const inferred = inferGender(product);
    if (inferred === 'male' || inferred === 'female') {
      setGender(inferred);
    }
  }, [product]);

  // Draw clothing overlay without edit outlines so the preview looks clean.
  const drawClothing = (ctx, img) => {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(img, clothingPos.x, clothingPos.y, clothingSize.w, clothingSize.h);
    ctx.restore();
  };

  const drawBottom = (ctx, img) => {
    if (!img || !img.complete || !img.naturalWidth || !selectedBottom) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(img, bottomPos.x, bottomPos.y, bottomSize.w, bottomSize.h);
    ctx.restore();
  };

  // Scale the mannequin and its preset clothing together.
  const drawModelCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const modelImg = modelImgRef.current;
    const clothingImg = clothingImgRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (modelImg?.complete && modelImg.naturalWidth) {
      const modelConfig = GENDER_CONFIGS[gender] || GENDER_CONFIGS.female;
      const shapeConfig = SHAPE_CONFIGS[bodyShape] || SHAPE_CONFIGS.regular;
      const source = modelConfig.sourceCrop || {
        x: 0,
        y: 0,
        w: modelImg.naturalWidth,
        h: modelImg.naturalHeight,
      };
      const scale = Math.min((CANVAS_W * modelConfig.modelWidth) / source.w, (CANVAS_H * 0.96) / source.h);
      const drawW = source.w * scale * shapeConfig.scaleX;
      const drawH = source.h * scale;
      const x = (CANVAS_W - drawW) / 2;
      const y = CANVAS_H - drawH - modelConfig.yOffset;

      ctx.save();
      // Lift the pale checker pattern behind the bundled mannequin to white.
      if (gender === 'female') ctx.filter = 'brightness(1.16) contrast(1.08)';
      ctx.globalAlpha = 0.86;
      ctx.drawImage(modelImg, source.x, source.y, source.w, source.h, x, y, drawW, drawH);
      ctx.restore();
    }

    if (isLowerGarmentType(selectedProductType)) {
      drawClothing(ctx, clothingImg);
      drawBottom(ctx, bottomImgRef.current);
    } else {
      drawBottom(ctx, bottomImgRef.current);
      drawClothing(ctx, clothingImg);
    }
  }, [gender, bodyShape, clothingPos, clothingSize, bottomPos, bottomSize, opacity, isDragging, activeLayer, selectedBottom, selectedProductType]);

  // Draw uploaded photo with clothing
  const drawPhotoCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !uploadedPhoto) return;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      // Fill white then draw photo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      // Scale photo to fit canvas maintaining aspect ratio
      const scale = Math.min(CANVAS_W / img.width, CANVAS_H / img.height);
      const x = (CANVAS_W - img.width * scale) / 2;
      const y = (CANVAS_H - img.height * scale) / 2;
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      if (isLowerGarmentType(selectedProductType)) {
        drawClothing(ctx, clothingImgRef.current);
        drawBottom(ctx, bottomImgRef.current);
      } else {
        drawBottom(ctx, bottomImgRef.current);
        drawClothing(ctx, clothingImgRef.current);
      }
    };
    img.src = uploadedPhoto;
    return () => { img.onload = null; };
  }, [mode, uploadedPhoto, clothingPos, clothingSize, bottomPos, bottomSize, opacity, activeLayer, selectedBottom, selectedProductType]);

  // Quick Preview uses the selected mannequin asset from public/models.
  useEffect(() => {
    if (mode !== 'model') return;
    const modelConfig = GENDER_CONFIGS[gender] || GENDER_CONFIGS.female;
    setModelLoaded(false);
    const img = new Image();
    img.onload = () => {
      modelImgRef.current = img;
      setModelLoaded(true);
    };
    img.onerror = () => {
      modelImgRef.current = null;
      setModelLoaded(true);
      showToast('Mannequin image failed to load.', 'error');
    };
    img.src = modelConfig.image;
  }, [mode, gender]);

 
  useEffect(() => {
    if (!clothingImage) return;
    setClothingLoaded(false);
    const img = new Image();
    img.onload = () => {
      clothingImgRef.current = img;
      setClothingLoaded(true);
      if (mode === 'model') {
        const fit = getQuickPreviewFit(bodyShape, product, img, gender);
        setClothingPos(fit.pos);
        setClothingSize(fit.size);
      }
    };
    img.onerror = (e) => {
      console.error('Clothing image failed to load:', clothingImage, e);
      clothingImgRef.current = null;
      setClothingLoaded(false);
      showToast('Clothing image failed to load — check the product image URL.', 'error');
    };
    img.src = clothingImage;
    return () => { img.onload = img.onerror = null; };
  }, [clothingImage, mode, gender, product, bodyShape]);

  useEffect(() => {
    if (!product || !recommendationType) {
      setRecommendations([]);
      setSelectedBottom(null);
      setActiveLayer('top');
      setRecommendationLoading(false);
      return;
    }

    let cancelled = false;
    const loadRecommendations = async () => {
      try {
        setRecommendationLoading(true);
        const response = await productAPI.getAll();
        const allProducts = getResponseList(response.data);
        const candidateProducts = allProducts
          .filter((item) => item?.id !== product.id)
          .filter((item) => recommendationType === 'skirt'
            ? isSkirtProduct(item)
            : recommendationType === 'bottom'
              ? isBottomProduct(item)
              : isTopProduct(item))
          .filter((item) => item?.active !== false);

        const enriched = await Promise.all(candidateProducts.map(async (item) => {
          let variants = Array.isArray(item.variants) ? item.variants : [];
          if (variants.length === 0) {
            try {
              const variantsResponse = await variantAPI.getByProductId(item.id);
              variants = getResponseList(variantsResponse.data);
            } catch {
              variants = [];
            }
          }

          const available = variants.filter(v => v.active !== false && v.stockQuantity > 0);
          const productWithVariants = { ...item, variants: available };
          const usableVariant = available.find(v => v.size === variant?.size && v.imageUrl)
            ?? available.find(v => v.size === variant?.size)
            ?? available.find(v => v.imageUrl) ?? available[0];
          if (!usableVariant) return null;

          return {
            product: productWithVariants,
            variant: usableVariant,
            ...scoreBottomMatch(variant, { product: productWithVariants, variant: usableVariant }),
          };
        }));

        const selectedGender = inferGender(product);
        const ranked = enriched
          .filter(Boolean)
          .filter((item) => {
            const itemGender = inferGender(item.product);
            return selectedGender === 'unisex' || itemGender === 'unisex' || itemGender === selectedGender || itemGender === gender;
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 4);

        if (!cancelled) setRecommendations(ranked);
      } catch (err) {
        console.error('Failed to load outfit recommendations:', err);
        if (!cancelled) {
          setRecommendations([]);
          showToast('Could not load outfit recommendations.', 'error');
        }
      } finally {
        if (!cancelled) setRecommendationLoading(false);
      }
    };

    loadRecommendations();
    return () => { cancelled = true; };
  }, [product, variant, gender, recommendationType]);

  useEffect(() => {
    if (!bottomImage) {
      bottomImgRef.current = null;
      setBottomLoaded(false);
      return;
    }

    setBottomLoaded(false);
    const img = new Image();
    img.onload = () => {
      bottomImgRef.current = img;
      setBottomLoaded(true);
      const fit = pairedFit(img);
      setBottomPos(fit.pos);
      setBottomSize(fit.size);
    };
    img.onerror = () => {
      bottomImgRef.current = null;
      setBottomLoaded(false);
      showToast('Recommended bottom image failed to load.', 'error');
    };
    img.src = bottomImage;
    return () => { img.onload = img.onerror = null; };
  }, [bottomImage, gender, bodyShape, recommendationType, selectedBottom?.product, mode, guides]);

  // Redraw when model or settings change
  useEffect(() => {
    if (mode === 'model' && modelLoaded) drawModelCanvas();
  }, [mode, modelLoaded, bodyShape, clothingPos, clothingSize, bottomPos, bottomSize, opacity, clothingLoaded, bottomLoaded, selectedBottom]);

  useEffect(() => {
    if (mode === 'photo' && uploadedPhoto) return drawPhotoCanvas();
  }, [mode, uploadedPhoto, clothingPos, clothingSize, bottomPos, bottomSize, opacity, clothingLoaded, bottomLoaded, selectedBottom]);


  function pairedFit(img) {
    if (mode === 'photo') {
      const fit = photoFit(guides, recommendationType, img);
      if (fit) return fit;
    }
    return getQuickPreviewFit(bodyShape, selectedBottom?.product, img, gender);
  }

  useEffect(() => {
    if (mode !== 'photo' || !clothingLoaded) return;
    const fit = photoFit(guides, selectedProductType, clothingImgRef.current);
    if (fit) {
      setClothingPos(fit.pos);
      setClothingSize(fit.size);
    }
  }, [guides, mode, clothingLoaded, selectedProductType]);

  function handlePose(results, live, setStatus) {
    const points = results.poseLandmarks;
    if (live) {
      setStatus(drawLiveFrame(canvasRef.current, videoRef.current, points,
        clothingImgRef.current, selectedProductType, adjustment));
      return;
    }
    const detected = photoGuides(points, CANVAS_W, CANVAS_H);
    setGuides(detected);
    const lower = isLowerGarmentType(selectedProductType);
    const anchor = lower ? detected.hips : detected.shoulders;
    setStatus(anchor ? (lower ? 'hipLock' : 'done') : 'error');
  }

  // Drag handlers
  const getCanvasPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  };

  const handleMouseDown = (e) => {
    if (mode === 'camera') return;
    const pos = getCanvasPos(e, canvasRef.current);
    const insideTop = pos.x >= clothingPos.x && pos.x <= clothingPos.x + clothingSize.w &&
        pos.y >= clothingPos.y && pos.y <= clothingPos.y + clothingSize.h;
    const insideBottom = selectedBottom &&
        pos.x >= bottomPos.x && pos.x <= bottomPos.x + bottomSize.w &&
        pos.y >= bottomPos.y && pos.y <= bottomPos.y + bottomSize.h;

    if (activeLayer === 'bottom' && insideBottom) {
      setIsDragging(true);
      setDragStart({ x: pos.x - bottomPos.x, y: pos.y - bottomPos.y });
    } else if (activeLayer === 'top' && insideTop) {
      setIsDragging(true);
      setDragStart({ x: pos.x - clothingPos.x, y: pos.y - clothingPos.y });
    } else if (insideTop) {
      setActiveLayer('top');
      setIsDragging(true);
      setDragStart({ x: pos.x - clothingPos.x, y: pos.y - clothingPos.y });
    } else if (insideBottom) {
      setActiveLayer('bottom');
      setIsDragging(true);
      setDragStart({ x: pos.x - bottomPos.x, y: pos.y - bottomPos.y });
    }
  };

  const handleMouseMove = (e) => {
    if (!isDragging || mode === 'camera') return;
    e.preventDefault();
    const pos = getCanvasPos(e, canvasRef.current);
    if (activeLayer === 'bottom' && selectedBottom) {
      setBottomPos({
        x: Math.max(0, Math.min(CANVAS_W - bottomSize.w, pos.x - dragStart.x)),
        y: Math.max(0, Math.min(CANVAS_H - bottomSize.h, pos.y - dragStart.y)),
      });
    } else {
      setClothingPos({
        x: Math.max(0, Math.min(CANVAS_W - clothingSize.w, pos.x - dragStart.x)),
        y: Math.max(0, Math.min(CANVAS_H - clothingSize.h, pos.y - dragStart.y)),
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    try {
      const link = document.createElement('a');
      link.download = `styletry-${product?.name || 'tryon'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Image downloaded!');
    } catch (err) {
      console.error('Download failed (likely a tainted canvas from a cross-origin image):', err);
      showToast('Could not download — the clothing image host needs to allow CORS for downloads to work.', 'error');
    }
  };

  const handleAddToCart = async () => {
    if (!variant?.id) { showToast('Please go back and select a variant', 'error'); return; }
    setAddingToCart(true);
    const result = await addToCart(variant.id, 1);
    let bottomResult = null;
    if (result?.success && selectedBottom?.variant?.id) {
      bottomResult = await addToCart(selectedBottom.variant.id, 1);
    }
    setAddingToCart(false);
    if (result?.success && (!selectedBottom || bottomResult?.success)) {
      showToast(selectedBottom ? 'Outfit added to cart!' : 'Added to cart!');
      setTimeout(() => navigate('/cart'), 1500);
    } else {
      showToast(bottomResult?.message || result?.message || 'Failed to add to cart', 'error');
    }
  };

  const resetClothing = () => {
    const fit = mode === 'model'
      ? getQuickPreviewFit(bodyShape, product, clothingImgRef.current, gender)
      : photoFit(guides, selectedProductType, clothingImgRef.current)
        ?? { pos: { x: 100, y: 130 }, size: { w: 200, h: 220 } };
    const bottomFit = pairedFit(bottomImgRef.current);

    setClothingPos(fit.pos);
    setClothingSize(fit.size);
    setBottomPos(bottomFit.pos);
    setBottomSize(bottomFit.size);
    setOpacity(0.92);
  };

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p style={{ fontSize: '3rem' }}>👗</p>
        <h2>No product selected</h2>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Please select a product from the shop first</p>
        <button onClick={() => navigate('/shop')} className="btn-primary">Browse Products</button>
      </div>
    );
  }

  return (
    <div className="fitting">
      {toast && (
        <div role="status" style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
          padding: '1rem 1.5rem', borderRadius: '0.5rem', fontWeight: '600', color: 'white',
          background: toast.type === 'error' ? '#dc2626' : '#10b981',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>{toast.msg}</div>
      )}

      <header className="fit-heading">
        <h1>Virtual Try-On</h1>
        <p>Approximate Visual Alignment · This preview cannot predict your size.</p>
      </header>
      <MediaControls mode={mode} status={poseStatus} onChange={(next, file) => {
        if (mode === next && !file) return;
        setGuides(null);
        setClothingPos({ x: 100, y: 130 });
        setClothingSize({ w: 200, h: 220 });
        setIsDragging(false);
        if (next === 'camera') {
          setSelectedBottom(null);
          setActiveLayer('top');
        }
        setAdjustment(defaults);
        changeMode(next, file);
      }} />
      {clothingImage && !clothingLoaded && <p role="status">Waiting for the garment image</p>}

      <div className="fit-grid" data-mode={mode}>
        <div className="fit-preview">
          {mode === 'model' && <MannequinControls options={genderOptions} gender={gender} setGender={setGender}
            shapes={SHAPE_CONFIGS} shape={bodyShape} setShape={setBodyShape} />}

          {/* Canvas */}
          <div style={{
            borderRadius: '1rem', overflow: 'hidden',
            border: '2px solid #e2e8f0',
            boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
            width: '100%', background: '#fff', position: 'relative',
          }}>
            <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
            <canvas key={mode}
              role="img" aria-label={product.name + " clothing preview"} ref={canvasRef}
              width={mode === 'camera' ? 640 : CANVAS_W}
              height={mode === 'camera' ? 480 : CANVAS_H}
              style={{
                width: '100%', height: 'auto', display: 'block',
                cursor: mode === 'camera' ? 'default' : (isDragging ? 'grabbing' : 'grab'),
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
            />
            {!modelLoaded && mode === 'model' && (
              <div style={{
                position: 'absolute', inset: 0, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                background: 'rgba(248,250,252,0.9)', flexDirection: 'column', gap: '0.5rem'
              }}>
                <div style={{ fontSize: '1.5rem' }}>⏳</div>
                <p style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading model...</p>
              </div>
            )}
          </div>
          {mode === 'camera' && <LiveAdjustments value={adjustment} onChange={setAdjustment} />}
          <p style={{ color: '#475569', fontSize: '0.72rem', textAlign: 'center', marginTop: '0.4rem' }}>
            {mode === 'camera' ? 'Live Camera shows the selected product only. Step back if the garment extends beyond the frame.' : 'Drag a garment or use the sliders to move it.'}
          </p>
        </div>

        {/* Controls Column */}
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Product Info */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 0.6rem 0', fontSize: '0.88rem', fontWeight: '700' }}>Selected Product</h3>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              {product.imageUrl && (
                <img src={product.imageUrl} alt={product.name}
                  style={{ width: '50px', height: '50px', objectFit: 'contain', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }} />
              )}
              <div>
                <p style={{ fontWeight: '700', margin: 0, fontSize: '0.88rem' }}>{product.name}</p>
                {variant && <p style={{ color: '#64748b', margin: '0.15rem 0 0 0', fontSize: '0.8rem' }}>{variant.size} • {variant.color}</p>}
                {variant && <p style={{ color: '#4f46e5', fontWeight: '800', margin: '0.15rem 0 0 0' }}>Rs {parseFloat(variant.price || 0).toLocaleString('en-IN')}</p>}
              </div>
            </div>
          </div>

          {/* Outfit Recommendations */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '0.88rem', fontWeight: '800' }}>Complete the Look</h3>
                <p style={{ margin: '0.15rem 0 0', color: '#64748b', fontSize: '0.75rem' }}>
                  {mode === 'camera' ? 'Switch to Quick Preview to layer a second item.' : recommendationType ? `Recommended ${recommendationLabel} for this item` : 'This item is already a complete outfit'}
                </p>
              </div>
              {selectedBottom && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBottom(null);
                    setActiveLayer('top');
                  }}
                  style={{
                    border: '1px solid #e2e8f0',
                    background: '#f8fafc',
                    borderRadius: '0.45rem',
                    padding: '0.35rem 0.55rem',
                    fontWeight: '700',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              )}
            </div>

            {!recommendationType ? (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>
                One-piece outfits do not need matching tops or bottoms.
              </p>
            ) : recommendationLoading ? (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>
                Loading matching {recommendationLabel}...
              </p>
            ) : recommendations.length === 0 ? (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>
                No matching pieces are available right now.
              </p>
            ) : (
              <div className="matches">
                {recommendations.map(item => {
                  const active = selectedBottom?.product.id === item.product.id;
                  return (
                    <PairingChoice key={item.product.id} active={active}
                      item={active ? selectedBottom : item}
                      disabled={mode === 'camera' || addingToCart}
                      onChoose={choice => {
                        const pair = { product: item.product, variant: choice };
                        setSelectedBottom({ ...pair, ...scoreBottomMatch(variant, pair) });
                        setActiveLayer('bottom');
                      }} />
                  );
                })}
                {selectedBottom && <small>Choose each size separately. The match score does not assess size.</small>}
                {mode === 'photo' && selectedBottom && guides &&
                  !(isLowerGarmentType(recommendationType) ? guides.hips : guides.shoulders) &&
                  <p role="status">Could not locate the {isLowerGarmentType(recommendationType) ? 'hips' : 'shoulders'}.
                    Adjust the second garment manually or choose a photo showing more of the body.</p>}
              </div>
            )}
          </div>

          {/* Adjust Clothing */}
          {mode !== 'camera' && (
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '0.88rem', fontWeight: '700' }}>Adjust Clothing</h3>
              {selectedBottom && (
                <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.75rem' }}>
                  {[
                    { key: 'top', label: 'Selected Product' },
                    { key: 'bottom', label: 'Recommended Item' },
                  ].map((layer) => (
                    <button
                      key={layer.key} aria-pressed={activeLayer === layer.key}
                      type="button"
                      onClick={() => setActiveLayer(layer.key)}
                      style={{
                        flex: 1,
                        padding: '0.45rem 0.6rem',
                        borderRadius: '0.5rem',
                        border: activeLayer === layer.key ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                        background: activeLayer === layer.key ? '#eef2ff' : '#ffffff',
                        color: activeLayer === layer.key ? '#4338ca' : '#475569',
                        fontWeight: '800',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                      }}
                    >
                      {layer.label}
                    </button>
                  ))}
                </div>
              )}
              {[
                {
                  label: 'Left',
                  value: activeLayer === 'bottom' && selectedBottom ? bottomPos.x : clothingPos.x,
                  min: 0,
                  max: CANVAS_W,
                  unit: 'px',
                  onChange: v => activeLayer === 'bottom' && selectedBottom
                    ? setBottomPos(p => ({ ...p, x: clamp(v, 0, CANVAS_W - bottomSize.w) }))
                    : setClothingPos(p => ({ ...p, x: clamp(v, 0, CANVAS_W - clothingSize.w) })),
                },
                {
                  label: 'Top',
                  value: activeLayer === 'bottom' && selectedBottom ? bottomPos.y : clothingPos.y,
                  min: 0,
                  max: CANVAS_H,
                  unit: 'px',
                  onChange: v => activeLayer === 'bottom' && selectedBottom
                    ? setBottomPos(p => ({ ...p, y: clamp(v, 0, CANVAS_H - bottomSize.h) }))
                    : setClothingPos(p => ({ ...p, y: clamp(v, 0, CANVAS_H - clothingSize.h) })),
                },
                {
                  label: 'Width',
                  value: activeLayer === 'bottom' && selectedBottom ? bottomSize.w : clothingSize.w,
                  min: 40,
                  max: 380,
                  unit: 'px',
                  onChange: v => activeLayer === 'bottom' && selectedBottom
                    ? setBottomSize(p => ({ ...p, w: v }))
                    : setClothingSize(p => ({ ...p, w: v })),
                },
                {
                  label: 'Height',
                  value: activeLayer === 'bottom' && selectedBottom ? bottomSize.h : clothingSize.h,
                  min: 40,
                  max: 550,
                  unit: 'px',
                  onChange: v => activeLayer === 'bottom' && selectedBottom
                    ? setBottomSize(p => ({ ...p, h: v }))
                    : setClothingSize(p => ({ ...p, h: v })),
                },
                { label: 'Opacity', value: Math.round(opacity * 100), min: 30, max: 100, unit: '%', onChange: v => setOpacity(v / 100) },
              ].map(({ label, value, min, max, unit, onChange }) => (
                <div key={label} style={{ marginBottom: '0.55rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#374151' }}>{label}</label>
                    <span style={{ fontSize: '0.78rem', color: '#4f46e5', fontWeight: '700' }}>{value}{unit}</span>
                  </div>
                  <input aria-label={label} type="range" min={min} max={max} value={value}
                    onChange={e => onChange(parseInt(e.target.value))}
                    style={{ width: '100%', accentColor: '#4f46e5' }} />
                </div>
              ))}
              <button onClick={resetClothing} style={{
                width: '100%', padding: '0.5rem', background: '#f1f5f9',
                border: '1px solid #e2e8f0', borderRadius: '0.5rem',
                fontWeight: '600', cursor: 'pointer', fontSize: '0.8rem', marginTop: '0.4rem',
              }}>Reset Position</button>
            </div>
          )}

          <details className="pose-guide">
            <summary>How It Works</summary>
            <p>MediaPipe Pose estimates points on your shoulders and hips. Their spacing guides the width and position of a flat garment image. Canvas draws the layers together.</p>
            <p>For a photo, use the sliders to adjust placement. The mannequin uses preset positions. Live Camera tracks the main garment only.</p>
          </details>
          {/* Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <button onClick={handleAddToCart} disabled={addingToCart} style={{
              padding: '0.85rem', background: 'linear-gradient(135deg, #4f46e5, #4338ca)',
              color: 'white', border: 'none', borderRadius: '0.75rem',
              fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem',
            }}>{addingToCart ? 'Adding...' : selectedBottom ? 'Add both items to cart' : 'Add to Cart'}</button>
            {mode !== 'camera' && (
              <button onClick={handleDownload} style={{
                padding: '0.85rem', background: '#17634d', color: 'white',
                border: 'none', borderRadius: '0.75rem', fontWeight: '700',
                cursor: 'pointer', fontSize: '0.95rem',
              }}>Download preview</button>
            )}
            <button onClick={() => navigate(-1)} style={{
              padding: '0.85rem', background: 'white', color: '#4f46e5',
              border: '2px solid #4f46e5', borderRadius: '0.75rem',
              fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem',
            }}>← Back to Product</button>
          </div>
        </div>
      </div>
    </div>
  );
}
