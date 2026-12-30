"use client";

import ProductPrice from "@/components/ui/ProductPrice";
import SystemIcon from "@/components/ui/SystemIcon";
import RetailCartButton from "@/components/ui/RetailCartButton";
import { halloweenPrice, halloweenIsActive } from "@/lib/seasonal-promotions";
import Image from "next/image";
import AddToCartFeedback from "@/components/cart/AddToCartFeedback";
import { useEffect, useRef, useState } from "react";
import { addCartItem, cartFulfillmentConflict, useCart } from "@/lib/cart-store";
import { requestSystemCartOpen } from "@/lib/cart-events";
import { withBasePath } from "@/lib/base-path";
import type { FulfillmentMode } from "@/lib/fulfillment-store";

type CollectionId = "amulette" | "abeille" | "coeur-sacre" | "oracle" | "confetti";
type ViewMode = "product" | "worn";
type SizeId = "mini" | "chica" | "mediana" | "grande" | "xl";

type BandanaColor = {
  id: string;
  name: string;
  swatch: string;
  productImage: string;
  wornImage: string;
};

type BandanaCollection = {
  id: CollectionId;
  name: string;
  eyebrow: string;
  symbol: string;
  description: string;
  detail: string;
  prices: Record<SizeId, number>;
  nationalPrices: Record<SizeId, number>;
  colors: BandanaColor[];
};

type BandanaSize = {
  id: SizeId;
  name: string;
  neck: string;
  example: string;
};

const WEB_SOURCE = "guaurritas-web";
const CUISINE_UI_MESSAGE = "guaurritas:cuisine-ui";
const CUISINE_COMMAND_MESSAGE = "guaurritas:cuisine-command";
const EMBED_SOURCE = "guaurritas-embed";

function BandanaImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  sizes: string;
  className: string;
  priority?: boolean;
}) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = loadedSrc === src;

  return (
    <>
      {!loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 font-interface text-xl font-bold tracking-[0.28em] text-[#8d7a84]"
        >
          <span className="animate-pulse">...</span>
        </span>
      )}
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        onLoad={() => setLoadedSrc(src)}
        className={`${className} transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}

const amuletteColors: BandanaColor[] = [
  { id: "crepuscule", name: "Crépuscule", swatch: "#3b3455", productImage: "/couture/bandanas/amulette-crepuscule-web.webp", wornImage: "/couture/bandanas/amulette-crepuscule-perro-web.webp" },
  { id: "foret", name: "Fôret", swatch: "#355c45", productImage: "/couture/bandanas/amulette-foret-web.webp", wornImage: "/couture/bandanas/amulette-foret-perro-web.webp" },
  { id: "ciel", name: "Ciel", swatch: "#a9cdf5", productImage: "/couture/bandanas/amulette-ciel-web.webp", wornImage: "/couture/bandanas/amulette-ciel-perro-web.webp" },
  { id: "framboise", name: "Framboise", swatch: "#bd496f", productImage: "/couture/bandanas/amulette-framboise-web.webp", wornImage: "/couture/bandanas/amulette-framboise-perro-web.webp" },
  { id: "ivoire", name: "Ivoire", swatch: "#eee4d2", productImage: "/couture/bandanas/amulette-ivoire-web.webp", wornImage: "/couture/bandanas/amulette-ivoire-perro-web.webp" },
  { id: "lilas", name: "Lilas", swatch: "#bba3d5", productImage: "/couture/bandanas/amulette-lilas-web.webp", wornImage: "/couture/bandanas/amulette-lilas-perro-web.webp" },
  { id: "soleil", name: "Soleil", swatch: "#d7a936", productImage: "/couture/bandanas/amulette-soleil-web.webp", wornImage: "/couture/bandanas/amulette-soleil-perro-web.webp" },
  { id: "tangerine", name: "Tangerine", swatch: "#dd7843", productImage: "/couture/bandanas/amulette-tangerine-web.webp", wornImage: "/couture/bandanas/amulette-tangerine-perro-web.webp" },
  { id: "terracotta", name: "Terracotta", swatch: "#b86549", productImage: "/couture/bandanas/amulette-terracotta-web.webp", wornImage: "/couture/bandanas/amulette-terracotta-perro-web.webp" },
];

const abeilleColors: BandanaColor[] = [
  { id: "ciel", name: "Ciel", swatch: "#a9cdf5", productImage: "/couture/bandanas/abeille-ciel-web.webp", wornImage: "/couture/bandanas/abeille-ciel-perro-web.webp" },
  { id: "foret", name: "Fôret", swatch: "#355c45", productImage: "/couture/bandanas/abeille-foret-web.webp", wornImage: "/couture/bandanas/abeille-foret-perro-web.webp" },
  { id: "tangerine", name: "Tangerine", swatch: "#dd7843", productImage: "/couture/bandanas/abeille-tangerine-web.webp", wornImage: "/couture/bandanas/abeille-tangerine-perro-web.webp" },
  { id: "lilas", name: "Lilas", swatch: "#bba3d5", productImage: "/couture/bandanas/abeille-lilas-web.webp", wornImage: "/couture/bandanas/abeille-lilas-perro-web.webp" },
  { id: "ivoire", name: "Ivoire", swatch: "#eee4d2", productImage: "/couture/bandanas/abeille-ivoire-web.webp", wornImage: "/couture/bandanas/abeille-ivoire-perro-web.webp" },
  { id: "framboise", name: "Framboise", swatch: "#bd496f", productImage: "/couture/bandanas/abeille-framboise-web.webp", wornImage: "/couture/bandanas/abeille-framboise-perro-web.webp" },
  { id: "soleil", name: "Soleil", swatch: "#d7a936", productImage: "/couture/bandanas/abeille-soleil-web.webp", wornImage: "/couture/bandanas/abeille-soleil-perro-web.webp" },
  { id: "terracotta", name: "Terracotta", swatch: "#b86549", productImage: "/couture/bandanas/abeille-terracotta-web.webp", wornImage: "/couture/bandanas/abeille-terracotta-perro-web.webp" },
];

const coeurSacreColors: BandanaColor[] = [
  { id: "ciel", name: "Ciel", swatch: "#a9cdf5", productImage: "/couture/bandanas/coeur-sacre-ciel-web.webp", wornImage: "/couture/bandanas/coeur-sacre-ciel-perro-web.webp" },
  { id: "foret", name: "Fôret", swatch: "#355c45", productImage: "/couture/bandanas/coeur-sacre-foret-web.webp", wornImage: "/couture/bandanas/coeur-sacre-foret-perro-web.webp" },
  { id: "framboise", name: "Framboise", swatch: "#bd496f", productImage: "/couture/bandanas/coeur-sacre-framboise-web.webp", wornImage: "/couture/bandanas/coeur-sacre-framboise-perro-web.webp" },
  { id: "ivoire", name: "Ivoire", swatch: "#eee4d2", productImage: "/couture/bandanas/coeur-sacre-ivoire-web.webp", wornImage: "/couture/bandanas/coeur-sacre-ivoire-perro-web.webp" },
  { id: "lilas", name: "Lilas", swatch: "#bba3d5", productImage: "/couture/bandanas/coeur-sacre-lilas-web.webp", wornImage: "/couture/bandanas/coeur-sacre-lilas-perro-web.webp" },
  { id: "soleil", name: "Soleil", swatch: "#d7a936", productImage: "/couture/bandanas/coeur-sacre-soleil-web.webp", wornImage: "/couture/bandanas/coeur-sacre-soleil-perro-web.webp" },
  { id: "tangerine", name: "Tangerine", swatch: "#dd7843", productImage: "/couture/bandanas/coeur-sacre-tangerine-web.webp", wornImage: "/couture/bandanas/coeur-sacre-tangerine-perro-web.webp" },
  { id: "terracotta", name: "Terracotta", swatch: "#b86549", productImage: "/couture/bandanas/coeur-sacre-terracotta-web.webp", wornImage: "/couture/bandanas/coeur-sacre-terracotta-perro-web.webp" },
];

const oracleColors: BandanaColor[] = [
  { id: "ciel", name: "Ciel", swatch: "#a9cdf5", productImage: "/couture/bandanas/oracle-ciel-web.webp", wornImage: "/couture/bandanas/oracle-ciel-perro-web.webp" },
  { id: "foret", name: "Fôret", swatch: "#355c45", productImage: "/couture/bandanas/oracle-foret-web.webp", wornImage: "/couture/bandanas/oracle-foret-perro-web.webp" },
  { id: "framboise", name: "Framboise", swatch: "#bd496f", productImage: "/couture/bandanas/oracle-framboise-web.webp", wornImage: "/couture/bandanas/oracle-framboise-perro-web.webp" },
  { id: "ivoire", name: "Ivoire", swatch: "#eee4d2", productImage: "/couture/bandanas/oracle-ivoire-web.webp", wornImage: "/couture/bandanas/oracle-ivoire-perro-web.webp" },
  { id: "lilas", name: "Lilas", swatch: "#bba3d5", productImage: "/couture/bandanas/oracle-lilas-web.webp", wornImage: "/couture/bandanas/oracle-lilas-perro-web.webp" },
  { id: "soleil", name: "Soleil", swatch: "#d7a936", productImage: "/couture/bandanas/oracle-soleil-web.webp", wornImage: "/couture/bandanas/oracle-soleil-perro-web.webp" },
  { id: "tangerine", name: "Tangerine", swatch: "#dd7843", productImage: "/couture/bandanas/oracle-tangerine-web.webp", wornImage: "/couture/bandanas/oracle-tangerine-perro-web.webp" },
  { id: "terracotta", name: "Terracotta", swatch: "#b86549", productImage: "/couture/bandanas/oracle-terracotta-web.webp", wornImage: "/couture/bandanas/oracle-terracotta-perro-web.webp" },
];

const confettiColors: BandanaColor[] = [
  { id: "rose", name: "Rosé", swatch: "linear-gradient(135deg,#ed93d4 0 68%,#ff6f19 68%)", productImage: "/couture/bandanas/confetti-rose-web.webp", wornImage: "/couture/bandanas/confetti-rose-perro-web.webp" },
  { id: "macaron", name: "Macaron", swatch: "linear-gradient(135deg,#f4accb 0 33%,#cbe6ef 33% 66%,#f4dfa4 66%)", productImage: "/couture/bandanas/confetti-macaron-web.webp", wornImage: "/couture/bandanas/confetti-macaron-perro-web.webp" },
  { id: "framboise", name: "Framboise", swatch: "linear-gradient(135deg,#c91577 0 68%,#baf0dc 68%)", productImage: "/couture/bandanas/confetti-framboise-web.webp", wornImage: "/couture/bandanas/confetti-framboise-perro-web.webp" },
];

const collections: BandanaCollection[] = [
  {
    id: "amulette",
    name: "Bandana Amulette",
    eyebrow: "Colección Amulette",
    symbol: "✦",
    description: "Un amuleto tejido para cuidar sus aventuras con mucho estilo.",
    detail:
      "Bandana artesanal tejida a mano, con flecos y herraje decorativo de ojo. Se ajusta con sus propias tiras y está pensada como accesorio de uso supervisado.",
    prices: { mini: 219, chica: 279, mediana: 329, grande: 379, xl: 439 },
    nationalPrices: { mini: 249, chica: 309, mediana: 359, grande: 409, xl: 479 },
    colors: amuletteColors,
  },
  {
    id: "abeille",
    name: "Bandana Abeille",
    eyebrow: "Colección Abeille",
    symbol: "abeille",
    description: "Tejido, cuentas y textura para un look especial sin perder el encanto artesanal.",
    detail:
      "Bandana artesanal tejida a mano, con flecos y cuentas decorativas. Se ajusta con sus propias tiras y está pensada como accesorio de uso supervisado.",
    prices: { mini: 219, chica: 279, mediana: 329, grande: 379, xl: 439 },
    nationalPrices: { mini: 249, chica: 309, mediana: 359, grande: 409, xl: 479 },
    colors: abeilleColors,
  },
  {
    id: "coeur-sacre",
    name: "Bandana Cœur Sacré",
    eyebrow: "Colección Cœur Sacré",
    symbol: "♥",
    description: "Tejido artesanal y un corazón protagonista para un look especial.",
    detail:
      "Bandana artesanal tejida a mano, con flecos y herraje decorativo de corazón. Se ajusta con sus propias tiras y está pensada como accesorio de uso supervisado.",
    prices: { mini: 219, chica: 279, mediana: 329, grande: 379, xl: 439 },
    nationalPrices: { mini: 249, chica: 309, mediana: 359, grande: 409, xl: 479 },
    colors: coeurSacreColors,
  },
  {
    id: "oracle",
    name: "Bandana Oracle",
    eyebrow: "Colección Oracle",
    symbol: "◉",
    description: "Una mirada protagonista tejida a mano para un look místico y especial.",
    detail:
      "Bandana artesanal tejida a mano, con flecos y aplique decorativo de ojo con cuentas. Se ajusta con sus propias tiras y está pensada como accesorio de uso supervisado.",
    prices: { mini: 219, chica: 279, mediana: 329, grande: 379, xl: 439 },
    nationalPrices: { mini: 249, chica: 309, mediana: 359, grande: 409, xl: 479 },
    colors: oracleColors,
  },
  {
    id: "confetti",
    name: "Bandana Confetti",
    eyebrow: "Colección Confetti",
    symbol: "✺",
    description: "Pompones, color y detalles joya para celebrar cada paseo como una fiesta.",
    detail:
      "Bandana artesanal tejida a mano con flecos, pompones y detalles decorativos. Se ajusta con sus propias tiras y está pensada como accesorio de uso supervisado.",
    prices: { mini: 219, chica: 279, mediana: 329, grande: 379, xl: 439 },
    nationalPrices: { mini: 249, chica: 309, mediana: 359, grande: 409, xl: 479 },
    colors: confettiColors,
  },
];

const sizes: BandanaSize[] = [
  { id: "mini", name: "Mini", neck: "18–25 cm", example: "Chihuahua · Pomerania" },
  { id: "chica", name: "Chica", neck: "25–32 cm", example: "Pug · Salchicha" },
  { id: "mediana", name: "Mediana", neck: "32–40 cm", example: "French · Beagle" },
  { id: "grande", name: "Grande", neck: "40–50 cm", example: "Labrador · Husky" },
  { id: "xl", name: "XL", neck: "Más de 50 cm", example: "Razas extra grandes" },
];

function money(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(value);
}

function recommendedSize(neck: number): SizeId | null {
  if (!Number.isFinite(neck) || neck < 18 || neck > 80) return null;
  if (neck <= 25) return "mini";
  if (neck <= 32) return "chica";
  if (neck <= 40) return "mediana";
  if (neck <= 50) return "grande";
  return "xl";
}

function pricesFor(collection: BandanaCollection, mode: FulfillmentMode) {
  const base = mode === "national" ? collection.nationalPrices : collection.prices;
  return Object.fromEntries(Object.entries(base).map(([size, price]) => [size, halloweenPrice("bandana", price)])) as Record<SizeId, number>;
}

export default function CoutureStoreApp({
  onBack,
  fulfillmentMode,
  embeddedInStore = false,
}: {
  onBack: () => void;
  fulfillmentMode: FulfillmentMode;
  embeddedInStore?: boolean;
}) {
  const catalogRef = useRef<HTMLElement>(null);
  const [collectionId, setCollectionId] = useState<CollectionId>("amulette");
  const [colorId, setColorId] = useState("ciel");
  const [sizeId, setSizeId] = useState<SizeId>("mediana");
  // La talla empieza sin elegir: evita compras con una talla que nadie revisó.
  const [sizeChosen, setSizeChosen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("product");
  const [fitHelperOpen, setFitHelperOpen] = useState(false);
  const [neckInput, setNeckInput] = useState("");
  const [notice, setNotice] = useState("");
  const [cartOpening, setCartOpening] = useState(false);
  const cartOpeningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartOpeningResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartOpeningRef = useRef(false);
  const { count: cartCount } = useCart();

  const openCoutureCart = () => {
    if (typeof window === "undefined") return;

    if (window.self !== window.top && window.matchMedia("(max-width: 639px)").matches) {
      window.parent.postMessage(
        { source: WEB_SOURCE, type: "guaurritas:cuisine-cart-request" },
        "*",
      );
      return;
    }

    if (cartOpeningRef.current) return;

    cartOpeningRef.current = true;
    setCartOpening(true);

    if (cartOpeningTimerRef.current) clearTimeout(cartOpeningTimerRef.current);
    if (cartOpeningResetTimerRef.current) clearTimeout(cartOpeningResetTimerRef.current);

    cartOpeningTimerRef.current = setTimeout(() => {
      requestSystemCartOpen();
      cartOpeningResetTimerRef.current = setTimeout(() => {
        cartOpeningRef.current = false;
        setCartOpening(false);
        cartOpeningResetTimerRef.current = null;
      }, 360);
      cartOpeningTimerRef.current = null;
    }, 90);
  };

  useEffect(
    () => () => {
      if (cartOpeningTimerRef.current) clearTimeout(cartOpeningTimerRef.current);
      if (cartOpeningResetTimerRef.current) clearTimeout(cartOpeningResetTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (window.self === window.top) return;

    window.parent.postMessage(
      {
        source: WEB_SOURCE,
        type: CUISINE_UI_MESSAGE,
        active: true,
        count: cartCount,
        backTarget: "guaurriverse",
        backLabel: "← Volver a los mundos",
      },
      "*",
    );
  }, [cartCount]);

  useEffect(() => {
    if (window.self === window.top) return;

    const handleCoutureCommand = (event: MessageEvent) => {
      if (event.source !== window.parent) return;

      const message = event.data;
      if (
        !message ||
        typeof message !== "object" ||
        message.source !== EMBED_SOURCE ||
        message.type !== CUISINE_COMMAND_MESSAGE
      ) {
        return;
      }

      if (message.action === "open-cart") {
        requestSystemCartOpen(message.viewport);
        return;
      }

      if (message.action === "back") {
        onBack();
      }
    };

    window.addEventListener("message", handleCoutureCommand);

    return () => {
      window.removeEventListener("message", handleCoutureCommand);
    };
  });

  useEffect(
    () => () => {
      if (window.self !== window.top) {
        window.parent.postMessage(
          {
            source: WEB_SOURCE,
            type: CUISINE_UI_MESSAGE,
            active: false,
            count: 0,
            backTarget: "guaurriverse",
          },
          "*",
        );
      }
    },
    [],
  );

  // Alto visible real de la ventana Tienda: la foto fija en desktop se ajusta a él.
  useEffect(() => {
    const view = catalogRef.current;
    if (!view || typeof ResizeObserver === "undefined") return;
    let scroller: HTMLElement | null = view.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) {
      scroller = scroller.parentElement;
    }
    if (!scroller) return;
    const target = scroller;
    const update = () => view.style.setProperty("--ficha-viewport-h", `${target.clientHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const collection = collections.find((item) => item.id === collectionId)!;
  const color = collection.colors.find((item) => item.id === colorId) ?? collection.colors[0];
  const size = sizes.find((item) => item.id === sizeId)!;
  const neckValue = Number(neckInput);
  const suggestedSizeId = recommendedSize(neckValue);
  const suggestedSize = sizes.find((item) => item.id === suggestedSizeId);
  const activePrices = pricesFor(collection, fulfillmentMode);
  const price = activePrices[sizeId];

  const galleryImage = viewMode === "product" ? color.productImage : color.wornImage;
  const galleryAlt =
    viewMode === "product"
      ? `${collection.name} color ${color.name}`
      : `Perrito usando ${collection.name} color ${color.name}`;

  const minimumPrice = Math.min(...Object.values(activePrices));
  const styleMinimums = collections.map((item) => Math.min(...Object.values(pricesFor(item, fulfillmentMode))));
  const allStylesSamePrice = styleMinimums.every((value) => value === styleMinimums[0]);

  const selectCollection = (next: BandanaCollection) => {
    setCollectionId(next.id);
    setColorId(next.colors[0].id);
    setViewMode("product");
    setNotice("");
  };

  const addToCart = () => {
    if (!sizeChosen) return;
    const conflict = cartFulfillmentConflict(fulfillmentMode);
    if (conflict) { setNotice(conflict); return; }
    addCartItem({
      id: `couture:${collection.id}:${color.id}:${size.id}`,
      name: collection.name,
      detail: `${color.name} · talla ${size.name}`,
      unitPrice: price,
      image: color.productImage,
      fulfillment: fulfillmentMode,
    });
    setNotice(
      `${collection.name} · ${color.name} · talla ${size.name} se agregó al carrito.`,
    );
  };

  return (
    <section ref={catalogRef} className="boutique-retail boutique-couture couture-ficha-v2 -m-4 min-h-[32rem] bg-[#fffdfd] text-[#2d2030] sm:-m-6">
      {!embeddedInStore && <div className="retail-cart-toolbar sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-[#d8c8d0] bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="font-interface text-[10px] font-bold uppercase tracking-[0.12em] text-[#69415a] transition hover:text-[#2d2030] sm:text-xs"
        >
          ← Volver a los mundos
        </button>
        <RetailCartButton count={cartCount} busy={cartOpening} onClick={openCoutureCart} />
      </div>}

      <header className="couture-hero border-b border-[#eadde3] bg-[radial-gradient(circle_at_top_left,#f9e7ef,transparent_38%),linear-gradient(135deg,#fffdfd,#f2e8ed)] px-5 py-5 text-center sm:px-8 sm:py-8">
        <p className="font-interface text-[11px] font-bold uppercase tracking-[0.24em] text-[#a66f89] sm:text-xs">
          ✦ El armario del Guaurriverse ✦
        </p>
        <h2 className="mt-2 font-title text-3xl font-semibold text-[#3a2030] sm:text-4xl">
          Guaurritas Couture
        </h2>
        <p className="mx-auto mt-2 max-w-2xl font-brand text-base leading-6 text-[#644e5b] sm:text-xl sm:leading-7">
          Elige su colección, descubre cada color puesto y encuentra la talla correcta sin adivinar.
        </p>
        <span className="mt-3 inline-flex rounded-full border border-[#ceb9c4] bg-white/80 px-3 py-1.5 font-interface text-[11px] font-bold uppercase tracking-[0.08em] text-[#614456] sm:mt-4">
          {fulfillmentMode === "national"
            ? <><SystemIcon name="box" /> Precios nacionales · envío aparte</>
            : <><SystemIcon name="pin" /> Precios para León</>}
        </span>
      </header>

      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-7 sm:py-7 lg:px-9">
        <div className={`couture-styles${allStylesSamePrice ? " has-same-price" : ""}`}>
          <p className="couture-step-title font-interface text-xs font-bold uppercase tracking-[0.16em] text-[#8a6577]" data-n="1" data-done="true">
            Elige su estilo
          </p>
          <div className="couture-styles-row -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
            {collections.map((item) => {
              const active = item.id === collection.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectCollection(item)}
                  aria-pressed={active}
                  className={`couture-style-card group relative flex w-[76vw] max-w-[17rem] shrink-0 snap-start items-center gap-3 rounded-2xl border p-3 text-left transition sm:block sm:w-auto sm:max-w-none sm:p-4 ${
                    active
                      ? "border-[#70425a] bg-[#f6eaf0] shadow-[3px_3px_0_#70425a]"
                      : "border-[#ddcfd6] bg-white hover:border-[#a77d91] hover:bg-[#fff8fb]"
                  }`}
                >
                  <span className={`couture-style-thumb relative block h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-full lg:h-28 ${item.id === "oracle" || item.id === "coeur-sacre" ? "bg-transparent" : "bg-white"}` }>
                    <BandanaImage
                      src={withBasePath(item.colors[0].productImage)}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 80px, 28vw"
                      className={`object-contain transition duration-300 ${item.id === "oracle" || item.id === "coeur-sacre" ? "scale-[1.08] p-0 mix-blend-multiply group-hover:scale-[1.12]" : "p-1 group-hover:scale-105"}`}
                    />
                  </span>
                  <span className="couture-style-copy min-w-0 sm:mt-3 sm:block">
                    <span className="couture-style-name block font-title text-base font-semibold leading-tight text-[#3a2030]">
                      {item.name.startsWith("Bandana ") ? <><span className="couture-style-prefix">Bandana </span>{item.name.slice(8)}</> : item.name}
                    </span>
                    <span className="couture-style-price mt-1 block font-interface text-[11px] font-bold uppercase tracking-[0.08em] text-[#97667e]">
                      <ProductPrice price={Math.min(...Object.values(pricesFor(item, fulfillmentMode)))} original={Math.min(...Object.values(fulfillmentMode === "national" ? item.nationalPrices : item.prices))} from />
                    </span>
                  </span>
                  {active && (
                    <span
                      className="couture-style-check absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#70425a] font-interface text-xs font-bold text-white sm:static sm:mt-2 sm:h-auto sm:w-auto sm:justify-start sm:bg-transparent sm:text-[11px] sm:uppercase sm:text-[#70425a]"
                      aria-label="Colección seleccionada"
                    >
                      <span className="sm:hidden">✓</span>
                      <span className="hidden sm:inline">Seleccionada ✓</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {allStylesSamePrice && (
            <span className="couture-styles-note">Todas desde {money(styleMinimums[0])}<span className="couture-styles-swipe"> · desliza para ver más ›</span></span>
          )}
        </div>

        <div className="couture-detail-grid mt-6 grid gap-5 sm:mt-8 sm:gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div className="couture-gallery lg:sticky lg:top-24 lg:z-10 lg:w-full lg:max-w-[min(28rem,calc(100dvh-13rem))] lg:justify-self-center lg:self-start">
            <div className="couture-photo relative aspect-square overflow-hidden rounded-[1.5rem] border border-[#d3c3cb] bg-white shadow-[0_12px_35px_rgba(79,45,64,0.08)] sm:rounded-[1.75rem]">
              <BandanaImage
                key={galleryImage}
                src={withBasePath(galleryImage)}
                alt={galleryAlt}
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 28rem"
                className="object-contain p-3 sm:p-7 lg:p-9"
              />
              <button
                type="button"
                className="couture-photo-arrow couture-photo-arrow--prev"
                onClick={() => setViewMode(viewMode === "product" ? "worn" : "product")}
                aria-label="Foto anterior"
              ><span aria-hidden="true">‹</span></button>
              <button
                type="button"
                className="couture-photo-arrow couture-photo-arrow--next"
                onClick={() => setViewMode(viewMode === "product" ? "worn" : "product")}
                aria-label="Foto siguiente"
              ><span aria-hidden="true">›</span></button>
              <button
                type="button"
                className="couture-photo-switch"
                onClick={() => setViewMode(viewMode === "product" ? "worn" : "product")}
              >
                {viewMode === "product" ? "Ver puesta en lomito ›" : "‹ Ver producto"}
              </button>
              <span className="couture-photo-badge absolute left-3 top-3 rounded-full border border-white/80 bg-[#42243a]/90 px-3 py-1.5 font-interface text-[11px] font-bold uppercase tracking-[0.08em] text-white sm:left-4 sm:top-4">
                {viewMode === "product" ? "Vista del producto" : "Así se ve puesto"}
              </span>
            </div>

            <div
              className="couture-views mt-3 grid grid-cols-2 gap-2"
              aria-label="Vistas del producto"
            >
              {(["product", "worn"] as const).map((mode) => {
                const active = mode === viewMode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${
                      active
                        ? "border-[#70425a] bg-[#f6eaf0] text-[#3a2030]"
                        : "border-[#ddcfd6] bg-white text-[#76636e] hover:border-[#a77d91]"
                    }`}
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                      <BandanaImage
                        src={withBasePath(mode === "product" ? color.productImage : color.wornImage)}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </span>
                    <span className="couture-view-label font-interface text-xs font-bold">
                      {mode === "product" ? "Producto" : <>Ver puesta en lomito<small>Así se ve en un perro real</small></>}
                    </span>
                  </button>
                );
              })}
            </div>


          </div>

          <div className="min-w-0">
            <p className="font-interface text-xs font-bold uppercase tracking-[0.16em] text-[#a66f89]">
              {collection.id === "abeille" ? <SystemIcon name="bee" /> : collection.symbol} {collection.eyebrow}
            </p>
            <h3 className="mt-1 font-title text-2xl font-semibold text-[#3a2030] sm:mt-2 sm:text-4xl">
              {collection.name}
            </h3>
            <p className="mt-2 font-brand text-base leading-6 text-[#604a57] sm:mt-3 sm:text-xl sm:leading-7">
              {collection.description}
            </p>
            <p className="couture-detail-text mt-4 hidden font-brand text-base leading-7 text-[#76636e] sm:block">
              {collection.detail}
            </p>
            <details className="couture-detail-acc mt-3 rounded-xl border border-[#e1d4da] bg-[#fffafa] px-3 py-2 sm:hidden">
              <summary className="cursor-pointer font-interface text-xs font-bold text-[#70425a]">
                Detalles de la pieza
              </summary>
              <p className="mt-2 font-brand text-sm leading-6 text-[#76636e]">{collection.detail}</p>
            </details>

            <fieldset className="couture-step couture-color-step mt-7">
              <legend className="couture-step-title font-interface text-xs font-bold uppercase tracking-[0.12em] text-[#614456]" data-n="2" data-done="true">
                Color: <span className="text-[#a05d7d]">{color.name}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {collection.colors.map((item) => {
                  const active = item.id === color.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setColorId(item.id);
                        setViewMode("product");
                        setNotice("");
                      }}
                      aria-pressed={active}
                      aria-label={item.name}
                      title={item.name}
                      data-light={item.id === "ivoire" ? "true" : undefined}
                      className={`couture-swatch flex min-h-11 items-center gap-2 rounded-full border px-3 py-2 font-interface text-xs font-bold transition ${
                        active
                          ? "border-[#70425a] bg-[#f6eaf0] text-[#3a2030] shadow-[2px_2px_0_#70425a]"
                          : "border-[#d8c9d0] bg-white text-[#71606a] hover:border-[#a77d91]"
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-black/15 shadow-inner"
                        style={{ background: item.swatch }}
                        aria-hidden="true"
                      />
                      <span className="couture-swatch-name">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="couture-step couture-size-step mt-5 sm:mt-8" data-step-current={!sizeChosen ? "true" : undefined}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <legend className="couture-step-title font-interface text-xs font-bold uppercase tracking-[0.12em] text-[#614456]" data-n="3" data-done={sizeChosen ? "true" : undefined}>
                  Talla
                </legend>
                <button
                  type="button"
                  onClick={() => setFitHelperOpen((open) => !open)}
                  className="min-h-11 px-1 font-interface text-xs font-bold text-[#8c5470] underline decoration-dotted underline-offset-4"
                  aria-expanded={fitHelperOpen}
                >
                  <SystemIcon name="ruler" /> No sé su talla
                </button>
              </div>

              {fitHelperOpen && (
                <div className="mt-3 rounded-2xl border border-[#ceb9c4] bg-[#fbf3f7] p-4">
                  <p className="font-interface text-[10px] font-bold uppercase tracking-[0.12em] text-[#513647]">
                    Mide el cuello en 3 pasos
                  </p>
                  <ol className="mt-2 space-y-1 font-brand text-sm leading-6 text-[#6c5864]">
                    <li>1. Rodea su cuello con una cinta, sin apretar.</li>
                    <li>2. Deja pasar dos dedos entre la cinta y su cuello.</li>
                    <li>3. Escribe la medida. Si queda entre tallas, elige la mayor.</li>
                  </ol>
                  <label className="mt-4 block font-interface text-[9px] font-bold uppercase tracking-[0.12em] text-[#614456]" htmlFor="couture-neck">
                    Contorno de cuello
                  </label>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      id="couture-neck"
                      type="number"
                      min="10"
                      max="80"
                      inputMode="decimal"
                      value={neckInput}
                      onChange={(event) => setNeckInput(event.target.value)}
                      placeholder="Ej. 34"
                      className="min-h-11 w-32 rounded-xl border border-[#bca8b2] bg-white px-3 text-base text-[#3a2030] outline-none focus:border-[#70425a] focus:ring-2 focus:ring-[#d9bcca]"
                    />
                    <span className="font-interface text-xs text-[#78636e]">cm</span>
                  </div>
                  {neckInput && suggestedSize ? (
                    <button
                      type="button"
                      onClick={() => { setSizeId(suggestedSize.id); setSizeChosen(true); setNotice(""); }}
                      className="mt-3 w-full rounded-xl border border-[#70425a] bg-white px-3 py-2 text-left font-interface text-[10px] font-bold text-[#4a2c3e] transition hover:bg-[#f4e6ed]"
                    >
                      Te recomendamos {suggestedSize.name} ({suggestedSize.neck}) · Elegir esta talla →
                    </button>
                  ) : neckInput ? (
                    <p className="mt-3 font-brand text-sm text-[#96546f]">
                      Revisa la medida. Nuestra guía cubre cuellos de 18 a 80 cm.
                    </p>
                  ) : null}
                </div>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2">
                {sizes.map((item) => {
                  const active = sizeChosen && item.id === sizeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSizeId(item.id);
                        setSizeChosen(true);
                        setNotice("");
                      }}
                      aria-pressed={active}
                      className={`min-h-[5.5rem] rounded-2xl border px-3 py-3 text-left transition sm:px-4 ${
                        active
                          ? "border-[#70425a] bg-[#f5eaf0] shadow-[2px_2px_0_#70425a]"
                          : "border-[#d9ccd2] bg-white hover:border-[#a77d91]"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="font-interface text-sm font-bold text-[#3a2030]">{item.name}</span>
                        <span className="font-title text-sm font-semibold text-[#70425a]">
                          <ProductPrice price={activePrices[item.id]} original={(fulfillmentMode === "national" ? collection.nationalPrices : collection.prices)[item.id]} />
                        </span>
                      </span>
                      <span className="mt-1 block font-interface text-[11px] font-bold text-[#8b6477]">
                        Cuello {item.neck}
                      </span>
                      <span className="mt-0.5 block font-brand text-sm text-[#786771]">{item.example}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <details className="mt-5 rounded-2xl border border-[#ded1d7] bg-white p-4 sm:mt-7">
              <summary className="cursor-pointer font-interface text-xs font-bold uppercase tracking-[0.08em] text-[#573b4b]">
                Ajuste, cuidado y uso seguro
              </summary>
              <div className="mt-3 space-y-2 font-brand text-sm leading-6 text-[#71606a]">
                <p>Ajusta las tiras dejando espacio para pasar dos dedos entre la bandana y su cuello.</p>
                <p>Limpia suavemente a mano y deja secar extendida. No uses blanqueador ni secadora.</p>
                <p>Es un accesorio decorativo: úsalo con supervisión y nunca para sujetar la correa.</p>
              </div>
            </details>

            <div className="couture-buy sticky bottom-0 z-30 -mx-4 mt-5 border-t border-[#e0d3d9] bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-12px_30px_rgba(64,35,52,0.08)] backdrop-blur sm:static sm:mx-0 sm:mt-7 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-5 sm:shadow-none">
              <div className="couture-buy-summary flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-interface text-[11px] font-bold uppercase tracking-[0.08em] text-[#8a7380]">
                    {color.name} · {sizeChosen ? `Talla ${size.name}` : "Talla pendiente"}
                    {` · ${fulfillmentMode === "leon" ? "León" : "Envío nacional"}`}
                  </p>
                  <p className="mt-1 font-title text-3xl font-semibold text-[#3a2030]">{sizeChosen ? <ProductPrice price={price} original={(fulfillmentMode === "national" ? collection.nationalPrices : collection.prices)[sizeId]} /> : `Desde ${money(minimumPrice)}`}</p>
                  {halloweenIsActive() && <p className="halloween-product-note">Halloween · 10 % de descuento aplicado · hasta el 31 de octubre</p>}
                </div>
                {sizeChosen && (
                  <p className="font-interface text-[11px] uppercase tracking-[0.08em] text-[#907d87]">
                    {minimumPrice === price ? "Precio inicial" : `Desde ${money(minimumPrice)}`}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={addToCart}
                disabled={!sizeChosen}
                className="boutique-purchase disabled:cursor-not-allowed disabled:border-[#b9a9b1] disabled:bg-[#b9a9b1] disabled:shadow-none mt-4 min-h-12 w-full rounded-xl border-2 border-[#3a2030] bg-[#3a2030] px-5 py-3 font-interface text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[4px_4px_0_#b98a9f] transition hover:-translate-y-0.5 hover:bg-[#5a3448] active:translate-y-0"
              >
                {sizeChosen ? `Agregar al carrito · ${money(price)}` : "Elige su talla"}
              </button>
              {!sizeChosen && (
                <p className="couture-pending-note" aria-live="polite">Elige la talla de tu lomito para continuar.</p>
              )}
              {notice && (
                <AddToCartFeedback blocked={notice.startsWith("Tu carrito ya contiene")} message={notice} image={withBasePath(color.productImage)} onContinue={() => { setNotice(""); catalogRef.current?.scrollIntoView({ block: "start" }); }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
