import Image from "next/image";
import { Smartphone, Laptop, Headphones, Watch, ShoppingCart, ShieldCheck, Truck, RotateCcw, HeadphonesIcon, Award, Download, CheckCircle2 } from "lucide-react";
import styles from "./page.module.css";
import { getProducts, Product } from "@/services/productService";
import ProductCard from "@/components/ui/ProductCard";

export default async function Home() {
  let products: Product[] = [];
  try {
    products = await getProducts();
  } catch (error) {
    console.error("Error loading products:", error);
  }

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <h1>El Futuro de la Tecnología Hoy.</h1>
            <p>Explora los últimos dispositivos inteligentes e innovaciones.</p>
            <button className={styles.primaryBtn}>Comprar Ahora</button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className={styles.categories}>
        <div className="container">
          <div className={styles.categoryGrid}>
            <div className={styles.categoryItem}>
              <Smartphone size={32} />
              <span>Smartphones</span>
            </div>
            <div className={styles.categoryItem}>
              <Laptop size={32} />
              <span>Portátiles</span>
            </div>
            <div className={styles.categoryItem}>
              <Headphones size={32} />
              <span>Audio</span>
            </div>
            <div className={styles.categoryItem}>
              <Watch size={32} />
              <span>Relojes Inteligentes</span>
            </div>
          </div>
        </div>
      </section>

      {/* Promo Banners */}
      <section className={styles.promos}>
        <div className="container">
          <div className={styles.promoGrid}>
            <div className={`${styles.promoCard} ${styles.promoLarge}`}>
              <h3>MacBook Air M2</h3>
              <p>Supercargado por M2.</p>
              <button className={styles.secondaryBtn}>Comprar Ahora</button>
            </div>
            <div className={`${styles.promoCard} ${styles.promoMedium}`}>
              <h3>Obtén hasta 40% de Descuento</h3>
              <p>En artículos seleccionados</p>
              <button className={styles.secondaryBtn}>Ver Ofertas</button>
            </div>
            <div className={styles.promoStacked}>
              <div className={`${styles.promoCard} ${styles.promoSmall}`}>
                <h4>Sonido que te Mueve.</h4>
                <button className={styles.textBtn}>Comprar Audio →</button>
              </div>
              <div className={`${styles.promoCard} ${styles.promoSmall} ${styles.promoLight}`}>
                <h4>Captura cada Detalle.</h4>
                <button className={styles.textBtn}>Comprar Cámaras →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className={styles.products}>
        <div className="container">
          <h2>Ofertas Relámpago</h2>
          <div className={styles.productGrid}>
            {products.slice(0, 4).map((product: any) => (
              <ProductCard key={product.id} product={product} discount="-20%" />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className={styles.newArrivals}>
        <div className="container">
          <h2>Nuevos Lanzamientos</h2>
          <div className={styles.newArrivalsGrid}>
            <div className={styles.newArrivalsMain}>
              <div className={styles.newBadge}>NUEVO LANZAMIENTO</div>
              <h3>AirPods Pro (2da Gen)</h3>
              <p>Audio Adaptativo. Cancelación de ruido de siguiente nivel.</p>
              <div className={styles.price}>$249.00</div>
              <button className={styles.secondaryBtn}>Comprar Ahora</button>
            </div>
            <div className={styles.newArrivalsList}>
              {products.slice(2, 6).map((product: any) => (
                <ProductCard key={product.id} product={product} isNew={true} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className={styles.bestSellers}>
        <div className="container">
          <h2>Los Más Vendidos</h2>
          <div className={styles.bestSellersGrid}>
            {products.slice(0, 5).map((product: any, index: number) => (
              <div key={product.id} className={styles.bestSellerCard}>
                <div className={styles.bestSellerNumber}>0{index + 1}</div>
                <div className={styles.bestSellerImagePlaceholder}>
                  {product.imageUrl ? (
                     <img src={product.imageUrl} alt={product.name} className={styles.productImg}/>
                  ) : (
                    <span className={styles.smallText}>Img</span>
                  )}
                </div>
                <div className={styles.bestSellerInfo}>
                  <h3>{product.name}</h3>
                  <p className={styles.price}>${product.price}</p>
                </div>
                <button className={styles.addToCartIconBtn}>
                  <ShoppingCart size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className={styles.benefits}>
        <div className="container">
          <div className={styles.benefitsGrid}>
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><ShieldCheck size={24} /></div>
              <div>
                <h4>Pago 100% Seguro</h4>
                <p>Tus transacciones son seguras.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><Truck size={24} /></div>
              <div>
                <h4>Envío Rápido y Gratis</h4>
                <p>En pedidos mayores a $100.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><RotateCcw size={24} /></div>
              <div>
                <h4>Devoluciones en 30 Días</h4>
                <p>Devoluciones sin complicaciones.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><HeadphonesIcon size={24} /></div>
              <div>
                <h4>Soporte 24/7</h4>
                <p>Estamos aquí para ayudarte.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <div className={styles.benefitIcon}><Award size={24} /></div>
              <div>
                <h4>Garantía Oficial</h4>
                <p>Productos genuinos con garantía.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* App & Newsletter Section */}
      <section className={styles.appPromo}>
        <div className="container">
          <div className={styles.appPromoGrid}>
            <div className={styles.appDownload}>
              <div className={styles.appText}>
                <h2>Compra más inteligente con nuestra App</h2>
                <p>Ofertas exclusivas de la app, pago más rápido y seguimiento en tiempo real.</p>
                <div className={styles.appButtons}>
                  <button className={styles.storeBtn}>App Store</button>
                  <button className={styles.storeBtn}>Google Play</button>
                </div>
              </div>
              <div className={styles.appFeatures}>
                <ul>
                  <li><CheckCircle2 size={16} /> Ofertas exclusivas en la App</li>
                  <li><CheckCircle2 size={16} /> Pago más rápido y seguro</li>
                  <li><CheckCircle2 size={16} /> Seguimiento de pedidos en tiempo real</li>
                  <li><CheckCircle2 size={16} /> Devoluciones fáciles</li>
                </ul>
              </div>
            </div>
            <div className={styles.newsletter}>
              <div className={styles.newsletterBox}>
                <h2>Únete al Club Example</h2>
                <p>Obtén ofertas exclusivas y descuentos directamente en tu bandeja.</p>
                <div className={styles.subscribeForm}>
                  <input type="email" placeholder="Ingresa tu correo" className={styles.emailInput} />
                  <button className={styles.primaryBtn}>Suscribirse</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
