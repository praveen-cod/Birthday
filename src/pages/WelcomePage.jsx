import { useNavigate } from 'react-router-dom';
import EnvelopeLetter from '../components/EnvelopeLetter';

/**
 * Page 2: Interactive Birthday Envelope & Greeting Letter experience.
 */
export default function WelcomePage() {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate('/celebration');
  };

  return <EnvelopeLetter onContinue={handleContinue} />;
}
