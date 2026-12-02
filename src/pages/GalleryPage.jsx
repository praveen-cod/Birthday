import { useNavigate } from 'react-router-dom';
import PhotoGallery, { POOJA_PHOTOS } from '../components/PhotoGallery';

/**
 * Page 4: Pooja's Four-Photo Birthday Gallery with GSAP burst reveal and background music.
 */
export default function GalleryPage() {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate('/finale');
  };

  return <PhotoGallery photos={POOJA_PHOTOS} onContinue={handleContinue} />;
}
