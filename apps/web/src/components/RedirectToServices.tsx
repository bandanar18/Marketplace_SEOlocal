import { useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

export function RedirectToServices() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith('/categorias/')) {
      navigate(`/servicios?categorySlug=${slug}`, { replace: true });
    } else if (location.pathname.startsWith('/ciudades/')) {
      navigate(`/agencias?city=${slug}`, { replace: true });
    } else if (location.pathname.startsWith('/industrias/')) {
      navigate(`/agencias?industry=${slug}`, { replace: true });
    } else {
      navigate('/servicios', { replace: true });
    }
  }, [slug, navigate, location]);

  return null;
}
