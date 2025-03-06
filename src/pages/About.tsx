
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const About = () => {
  const team = [
    {
      name: "Elena Rodríguez",
      role: "Fundadora & CEO",
      bio: "Elena fundó Jobersity con la visión de democratizar la educación de alta calidad, creando un nuevo paradigma donde los estudiantes también son dueños.",
      image: "https://randomuser.me/api/portraits/women/22.jpg"
    },
    {
      name: "Daniel Hernández",
      role: "Director de Educación",
      bio: "Daniel supervisa el desarrollo curricular y asegura que todos los cursos cumplan con los más altos estándares de calidad educativa.",
      image: "https://randomuser.me/api/portraits/men/36.jpg"
    },
    {
      name: "Laura Martínez",
      role: "Directora de Tecnología",
      bio: "Laura lidera el desarrollo técnico de la plataforma, asegurando una experiencia fluida y accesible para todos los usuarios.",
      image: "https://randomuser.me/api/portraits/women/65.jpg"
    },
    {
      name: "Javier Torres",
      role: "Director de Comunidad",
      bio: "Javier trabaja para construir y nutrir la comunidad de dueños de Jobersity, creando un espacio colaborativo y enriquecedor.",
      image: "https://randomuser.me/api/portraits/men/42.jpg"
    }
  ];

  const stats = [
    { value: "5,000+", label: "Dueños" },
    { value: "100+", label: "Cursos" },
    { value: "50+", label: "Instructores" },
    { value: "25+", label: "Países" }
  ];

  const values = [
    {
      title: "Educación Accesible",
      description: "Creemos que la educación de calidad debe ser accesible para todos, independientemente de su ubicación o situación económica."
    },
    {
      title: "Propiedad Compartida",
      description: "Nuestro modelo revolucionario permite que los estudiantes también sean dueños, alineando incentivos y creando una comunidad comprometida."
    },
    {
      title: "Aprendizaje Continuo",
      description: "Fomentamos una cultura de aprendizaje permanente, con contenido actualizado y relevante para el mundo actual."
    },
    {
      title: "Comunidad Colaborativa",
      description: "Construimos una comunidad donde el conocimiento se comparte libremente, potenciando el crecimiento colectivo e individual."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow pt-24">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-primary/10 to-primary/5 py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="heading-xl mb-6 animate-fade-in">Sobre Jobersity</h1>
              <p className="paragraph-lg text-muted-foreground mb-8 animate-slide-up">
                Jobersity nació con una misión revolucionaria: transformar la educación online permitiendo que los estudiantes se conviertan en dueños de su universidad.
              </p>
            </div>
          </div>
        </section>
        
        {/* Story Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                  Nuestra Historia
                </span>
                <h2 className="heading-lg mb-6">Reimaginando la Educación Online</h2>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    Jobersity fue fundada en 2021 con una idea revolucionaria: ¿Y si los estudiantes pudieran ser dueños de su universidad? ¿Si pudieran acceder a educación de calidad y al mismo tiempo formar parte de algo más grande?
                  </p>
                  <p>
                    Nuestra fundadora, Elena Rodríguez, tras años trabajando en educación online, identificó un problema fundamental: las plataformas de cursos online tradicionales crean una relación transaccional y de corto plazo con los estudiantes.
                  </p>
                  <p>
                    Con esta visión, creamos un modelo donde, por un pago único, los estudiantes se convierten en dueños de Jobersity, obteniendo acceso de por vida a todos los cursos y formando parte de una comunidad comprometida con el aprendizaje continuo.
                  </p>
                  <p>
                    Hoy, miles de personas confían en Jobersity no solo como su plataforma de aprendizaje, sino como una inversión en su educación permanente.
                  </p>
                </div>
                <div className="mt-8">
                  <Link to="/ownership">
                    <Button className="btn-shine">Forma Parte de Nuestra Historia</Button>
                  </Link>
                </div>
              </div>
              
              <div className="relative">
                <div className="relative z-10 rounded-lg overflow-hidden shadow-xl">
                  <img 
                    src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop" 
                    alt="Equipo de Jobersity" 
                    className="w-full h-auto"
                  />
                </div>
                <div className="absolute -z-10 inset-0 bg-primary/20 rounded-lg transform translate-x-4 translate-y-4" />
              </div>
            </div>
          </div>
        </section>
        
        {/* Stats Section */}
        <section className="py-16 bg-secondary/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="text-center p-6 rounded-lg glass-panel animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-muted-foreground font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Values Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Nuestros Valores
              </span>
              <h2 className="heading-lg mb-4">Lo Que Nos Define</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl mx-auto">
                Estos principios guían todas nuestras decisiones y definen la experiencia educativa de Jobersity.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {values.map((value, index) => (
                <div 
                  key={index} 
                  className="p-6 rounded-lg glass-panel animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <h3 className="font-semibold text-xl mb-2">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Team Section */}
        <section className="py-20 bg-secondary/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Nuestro Equipo
              </span>
              <h2 className="heading-lg mb-4">Las Mentes Detrás de Jobersity</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl mx-auto">
                Conoce a las personas comprometidas con transformar la educación online.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {team.map((member, index) => (
                <div 
                  key={index} 
                  className="rounded-lg overflow-hidden glass-panel animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="aspect-square overflow-hidden">
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-lg">{member.name}</h3>
                    <p className="text-primary text-sm mb-3">{member.role}</p>
                    <p className="text-muted-foreground text-sm">{member.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-3xl mx-auto">
              <h2 className="heading-lg mb-6">Únete a la Revolución Educativa</h2>
              <p className="paragraph-lg text-muted-foreground mb-8">
                Conviértete en dueño de Jobersity hoy y forma parte de una comunidad que está redefiniendo el futuro de la educación online.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button size="lg" className="btn-shine">
                  Convertirse en Dueño
                </Button>
                <Link to="/courses">
                  <Button size="lg" variant="outline" className="hover:border-primary hover:text-primary">
                    Explorar Cursos
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default About;
