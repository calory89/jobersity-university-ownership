
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/80 backdrop-blur-md shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link 
            to="/" 
            className="text-2xl font-bold text-primary transition-opacity hover:opacity-80"
          >
            Jobersity
          </Link>
          
          <div className="hidden md:flex md:items-center md:space-x-8">
            <nav className="flex space-x-8">
              <Link 
                to="/courses" 
                className="text-foreground/80 hover:text-primary transition-colors"
              >
                Cursos
              </Link>
              <Link 
                to="/ownership" 
                className="text-foreground/80 hover:text-primary transition-colors"
              >
                Convertirse en Dueño
              </Link>
              <Link 
                to="/about" 
                className="text-foreground/80 hover:text-primary transition-colors"
              >
                Acerca de
              </Link>
            </nav>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                className="transition-all hover:border-primary hover:text-primary"
              >
                Iniciar Sesión
              </Button>
              <Button className="btn-shine">Registrarse</Button>
            </div>
          </div>
          
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      
      {isMenuOpen && (
        <div className="md:hidden bg-background border-t animate-slide-down">
          <nav className="flex flex-col space-y-4 p-4">
            <Link 
              to="/courses" 
              className="text-foreground/80 hover:text-primary transition-colors py-2"
            >
              Cursos
            </Link>
            <Link 
              to="/ownership" 
              className="text-foreground/80 hover:text-primary transition-colors py-2"
            >
              Convertirse en Dueño
            </Link>
            <Link 
              to="/about" 
              className="text-foreground/80 hover:text-primary transition-colors py-2"
            >
              Acerca de
            </Link>
            <div className="flex flex-col space-y-2 pt-2">
              <Button 
                variant="outline" 
                className="w-full justify-center transition-all hover:border-primary hover:text-primary"
              >
                Iniciar Sesión
              </Button>
              <Button className="btn-shine w-full justify-center">
                Registrarse
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
