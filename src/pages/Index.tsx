
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ChevronRight, GraduationCap, Users, Zap, DollarSign } from "lucide-react";
import FeaturedCourse from "@/components/FeaturedCourse";
import CourseCard from "@/components/CourseCard";
import OwnershipBenefits from "@/components/OwnershipBenefits";
import { Link } from "react-router-dom";

const Index = () => {
  const [isVisible, setIsVisible] = useState({
    hero: false,
    featured: false,
    courses: false,
    ownership: false,
    testimonials: false,
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({
              ...prev,
              [entry.target.id]: true,
            }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = ["hero", "featured", "courses", "ownership", "testimonials"];
    sections.forEach((section) => {
      const element = document.getElementById(section);
      if (element) observer.observe(element);
    });

    return () => {
      sections.forEach((section) => {
        const element = document.getElementById(section);
        if (element) observer.unobserve(element);
      });
    };
  }, []);

  const featuredCourse = {
    title: "MBA en Gestión de Negocios Digitales",
    description: "Aprende a liderar organizaciones en la era digital con este completo MBA diseñado para el mundo empresarial del futuro.",
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2070&auto=format&fit=crop",
    category: "MBA",
    isOwnerOnly: true,
    price: 2999,
    instructor: "Ana Martínez"
  };

  const courses = [
    {
      title: "MBA en Inteligencia Artificial y Negocios",
      description: "Un programa MBA completo sobre la integración de IA en estrategias empresariales modernas y su impacto en el mundo corporativo.",
      imageUrl: "https://images.unsplash.com/photo-1677442135131-4d7c113dd6c8?q=80&w=2070&auto=format&fit=crop",
      category: "MBA",
      isOwnerOnly: true,
    },
    {
      title: "Marketing Digital Estratégico",
      description: "Aprende estrategias efectivas de marketing digital para hacer crecer tu negocio o marca personal en el entorno online.",
      imageUrl: "https://images.unsplash.com/photo-1557838923-2985c318be48?q=80&w=2031&auto=format&fit=crop",
      category: "Marketing",
      isOwnerOnly: false,
      price: 149,
    },
    {
      title: "Diseño UX/UI Moderno",
      description: "Domina las técnicas y principios del diseño de experiencia de usuario e interfaces modernas para crear productos digitales atractivos.",
      imageUrl: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=2070&auto=format&fit=crop",
      category: "Diseño",
      isOwnerOnly: false,
      price: 179,
    },
    {
      title: "MBA en Finanzas e Inversiones",
      description: "Un programa MBA completo sobre gestión financiera, inversiones y creación de patrimonio en la economía global.",
      imageUrl: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=2070&auto=format&fit=crop",
      category: "MBA",
      isOwnerOnly: true,
    },
  ];

  const testimonials = [
    {
      name: "Carlos Rodríguez",
      role: "Dueño desde 2022",
      content: "Convertirme en dueño de Jobersity fue una de las mejores decisiones que he tomado. No solo he podido acceder a todos los cursos, sino que me siento parte de una comunidad que está redefiniendo la educación.",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    },
    {
      name: "María Gómez",
      role: "Dueña desde 2021",
      content: "El modelo de Jobersity es revolucionario. Como dueña, no solo aprendo constantemente sino que también participo activamente en el crecimiento de la universidad. El retorno de inversión ha sido increíble.",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    },
    {
      name: "Juan López",
      role: "Dueño desde 2023",
      content: "La calidad de los cursos es excepcional y el hecho de tener acceso ilimitado como dueño hace que la inversión valga completamente la pena. Recomiendo Jobersity a todos los que buscan una educación de calidad.",
      avatar: "https://randomuser.me/api/portraits/men/62.jpg",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section 
        id="hero" 
        className="min-h-screen flex items-center pt-16 relative overflow-hidden"
      >
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-white via-blue-50 to-white" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute rounded-full w-96 h-96 bg-primary/20 top-1/4 -left-48 blur-3xl" />
          <div className="absolute rounded-full w-96 h-96 bg-blue-400/20 bottom-1/4 -right-48 blur-3xl" />
        </div>
        
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12 transition-all duration-1000 ${isVisible.hero ? 'opacity-100' : 'opacity-0 translate-y-10'}`}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                La universidad del futuro
              </span>
              <h1 className="heading-xl mb-6">
                Sé dueño de tu vida y de la universidad del futuro
              </h1>
              <p className="paragraph-lg text-muted-foreground mb-8">
                En Jobersity, puedes convertirte en propietario, acceder gratis a miles de cursos y MBAs, y recibir ingresos mensuales por ser parte de la revolución educativa.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="btn-shine">
                  Convertirse en Propietario
                </Button>
                <Button size="lg" variant="outline" className="hover:border-primary hover:text-primary">
                  Explorar Cursos y MBAs <ChevronRight size={16} className="ml-1" />
                </Button>
              </div>
              
              <div className="grid grid-cols-4 gap-4 mt-12">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <GraduationCap className="text-primary" size={24} />
                  </div>
                  <p className="text-sm font-medium">+1000 Cursos</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <Users className="text-primary" size={24} />
                  </div>
                  <p className="text-sm font-medium">+5000 Propietarios</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <Zap className="text-primary" size={24} />
                  </div>
                  <p className="text-sm font-medium">Acceso Ilimitado</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <DollarSign className="text-primary" size={24} />
                  </div>
                  <p className="text-sm font-medium">Ingresos Mensuales</p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative z-10 rounded-lg overflow-hidden shadow-xl">
                <img 
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2070&auto=format&fit=crop" 
                  alt="Estudiantes de Jobersity" 
                  className="w-full h-auto"
                />
              </div>
              <div className="absolute -z-10 inset-0 bg-primary/20 rounded-lg transform translate-x-4 translate-y-4" />
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Course Section */}
      <section 
        id="featured" 
        className="py-20 bg-secondary/30"
      >
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible.featured ? 'opacity-100' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">MBA Destacado</h2>
            <p className="paragraph-lg text-muted-foreground mx-auto max-w-2xl">
              Descubre nuestro programa MBA más popular, diseñado para ofrecerte conocimientos prácticos y valiosos para el mundo profesional.
            </p>
          </div>
          
          <FeaturedCourse {...featuredCourse} />
        </div>
      </section>
      
      {/* Courses Section */}
      <section 
        id="courses" 
        className="py-20"
      >
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible.courses ? 'opacity-100' : 'opacity-0 translate-y-10'}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="heading-lg mb-4">Explora Nuestros Cursos y MBAs</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl">
                Miles de cursos y programas MBA de alta calidad impartidos por expertos en sus campos.
              </p>
            </div>
            <Link to="/courses">
              <Button variant="outline" className="mt-4 md:mt-0 hover:border-primary hover:text-primary">
                Ver Todos los Cursos <ChevronRight size={16} className="ml-1" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course, index) => (
              <div 
                key={index} 
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CourseCard {...course} />
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Ownership Section */}
      <section 
        id="ownership" 
        className="py-20 bg-secondary/30"
      >
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible.ownership ? 'opacity-100' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Modelo Revolucionario
            </span>
            <h2 className="heading-lg mb-4">Beneficios de ser Propietario</h2>
            <p className="paragraph-lg text-muted-foreground mx-auto max-w-2xl">
              Al convertirte en propietario de Jobersity, no solo transformas tu educación, sino que también generas ingresos mensuales.
            </p>
          </div>
          
          <OwnershipBenefits />
          
          <div className="mt-12 text-center">
            <Link to="/ownership">
              <Button size="lg" className="btn-shine">
                Convertirse en Propietario Ahora
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Testimonials Section */}
      <section 
        id="testimonials" 
        className="py-20"
      >
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible.testimonials ? 'opacity-100' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">Lo Que Dicen Nuestros Propietarios</h2>
            <p className="paragraph-lg text-muted-foreground mx-auto max-w-2xl">
              Descubre las experiencias de quienes ya son parte de la comunidad de propietarios de Jobersity.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index} 
                className="p-6 rounded-lg glass-panel animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start gap-4 mb-4">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name} 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold">{testimonial.name}</h3>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-muted-foreground italic">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Sé Dueño de Tu Vida y de la Universidad del Futuro</h2>
          <p className="text-lg md:text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Conviértete en propietario de Jobersity hoy, accede a miles de cursos gratis y genera ingresos mensuales.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              className="bg-white text-primary hover:bg-white/90"
            >
              Convertirse en Propietario
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-white text-white hover:bg-white/10"
            >
              Saber Más
            </Button>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Index;
