import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './FolderPortfolio.css';

const fanConfig = [
  { rotate: -15, y: -5 },
  { rotate: 0, y: -10 },
  { rotate: 14, y: -5 },
];

interface FolderItem {
  id: string;
  name: string;
  color: string;
  images: string[];
}

const folders: FolderItem[] = [
  {
    id: '01',
    name: 'Branding',
    color: '#E8BA14',
    images: [
      'https://images.unsplash.com/photo-1634942537034-2531766767d1?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=800&auto=format&fit=crop',
    ],
  },
  {
    id: '02',
    name: 'Motion design',
    color: '#C8CBBC',
    images: [
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1536240478700-b869ad10df08?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=800&auto=format&fit=crop',
    ],
  },
  {
    id: '03',
    name: 'UI & UX',
    color: '#B5B8AE',
    images: [
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1555421689-d68471e189f2?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop',
    ],
  },
  {
    id: '04',
    name: 'Graphisme',
    color: '#9EA09A',
    images: [
      'https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=800&auto=format&fit=crop',
    ],
  },
  {
    id: '05',
    name: '3D Animation',
    color: '#E8BA14',
    images: [
      'https://images.unsplash.com/photo-1618005198919-d3d4b5a92eee?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1620121692029-d088224ddc74?q=80&w=800&auto=format&fit=crop',
    ],
  },
];

function FolderCard({ id, name, color, images }: FolderItem) {
  return (
    <div
      className="fp-folder"
      style={{ '--folder-color': color } as React.CSSProperties}
    >
      <div className="fp-tab" />
      <div className="fp-body">
        <div className="fp-preview">
          {images.map((src, i) => (
            <div key={i} className="fp-preview-img">
              <img src={src} alt="" />
            </div>
          ))}
        </div>
        <div className="fp-info">
          <p className="fp-index">{id}</p>
          <h1 className="fp-name">{name}</h1>
        </div>
      </div>
    </div>
  );
}

export function FolderPortfolio() {
  const foldersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!foldersRef.current) return;
    const folderEls = Array.from(
      foldersRef.current.querySelectorAll<HTMLElement>('.fp-folder')
    );
    const cleanups: (() => void)[] = [];

    folderEls.forEach((folder) => {
      const images = folder.querySelectorAll<HTMLElement>('.fp-preview-img');

      const onEnter = () => {
        folderEls.forEach((f) => {
          if (f !== folder) f.classList.add('disabled');
        });
        images.forEach((img, i) => {
          const { rotate, y } = fanConfig[i];
          gsap.killTweensOf(img);
          gsap.fromTo(
            img,
            { opacity: 0, y: 40, rotate: 0, scale: 0.88 },
            {
              opacity: 1,
              y,
              rotate,
              scale: 1,
              duration: 0.55,
              delay: i * 0.07,
              ease: 'back.out(1.6)',
            }
          );
        });
      };

      const onLeave = () => {
        folderEls.forEach((f) => f.classList.remove('disabled'));
        images.forEach((img, i) => {
          gsap.killTweensOf(img);
          gsap.to(img, {
            opacity: 0,
            y: 30,
            rotate: 0,
            scale: 0.92,
            duration: 0.28,
            delay: i * 0.03,
            ease: 'power2.inOut',
          });
        });
      };

      folder.addEventListener('mouseenter', onEnter);
      folder.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        folder.removeEventListener('mouseenter', onEnter);
        folder.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <div className="fp-page">
      <div className="fp-container">
        <header className="fp-header">
          <div className="fp-logo">Bag</div>
          <div className="fp-nav-col">
            <span className="fp-nav-label">PRODUCT</span>
            <span>FEATURES</span>
            <span>PRICING</span>
            <span>BOOK A DEMO</span>
          </div>
          <div className="fp-nav-col">
            <span className="fp-nav-label">EXPLORE</span>
            <span>EVENTS</span>
            <span>BLOG</span>
          </div>
          <div className="fp-nav-col">
            <span className="fp-nav-label">CONTACTS US</span>
            <span>+256 123 456 789</span>
            <span>INFO@ANELKABAG.COM</span>
          </div>
        </header>

        <main className="fp-main">
          <div className="fp-folders" ref={foldersRef}>
            <div className="fp-row">
              {folders.slice(0, 2).map((f) => (
                <FolderCard key={f.id} {...f} />
              ))}
            </div>
            <div className="fp-row">
              {folders.slice(2).map((f) => (
                <FolderCard key={f.id} {...f} />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
