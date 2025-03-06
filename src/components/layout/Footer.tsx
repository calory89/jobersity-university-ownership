
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-secondary/50 border-t border-border/50 py-12 mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-primary">Jobersity</h3>
            <p className="text-muted-foreground">
              Una universidad online donde puedes convertirte en dueño y acceder a todos los cursos gratis.
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold">Enlaces</h4>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/courses" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Cursos
                </Link>
              </li>
              <li>
                <Link 
                  to="/ownership" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Convertirse en Dueño
                </Link>
              </li>
              <li>
                <Link 
                  to="/about" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Acerca de
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold">Soporte</h4>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/faq" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Preguntas Frecuentes
                </Link>
              </li>
              <li>
                <Link 
                  to="/contact" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Contacto
                </Link>
              </li>
              <li>
                <Link 
                  to="/privacy" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Privacidad
                </Link>
              </li>
              <li>
                <Link 
                  to="/terms" 
                  className="text-foreground/70 hover:text-primary transition-colors"
                >
                  Términos
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold">Newsletter</h4>
            <p className="text-muted-foreground">
              Suscríbete para recibir las últimas noticias y actualizaciones.
            </p>
            <form className="flex flex-col sm:flex-row gap-2">
              <input 
                type="email" 
                placeholder="Tu email" 
                className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button 
                type="submit" 
                className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm hover:bg-primary/90 transition-colors"
              >
                Suscribir
              </button>
            </form>
          </div>
        </div>
        
        <div className="border-t border-border/50 mt-8 pt-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Jobersity. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
