
import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CourseCard from "@/components/CourseCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

const Courses = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const courses = [
    {
      title: "Introducción a la Inteligencia Artificial",
      description: "Un curso completo sobre los fundamentos de la IA, machine learning y sus aplicaciones prácticas en el mundo actual.",
      imageUrl: "https://images.unsplash.com/photo-1677442135131-4d7c113dd6c8?q=80&w=2070&auto=format&fit=crop",
      category: "Tecnología",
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
      title: "Finanzas Personales e Inversiones",
      description: "Aprende a manejar tus finanzas personales, invertir con inteligencia y trabajar hacia la independencia financiera.",
      imageUrl: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=2070&auto=format&fit=crop",
      category: "Finanzas",
      isOwnerOnly: true,
    },
    {
      title: "Desarrollo Web Avanzado con React y Node.js",
      description: "Aprende a construir aplicaciones web modernas utilizando las últimas tecnologías y metodologías en el desarrollo full-stack.",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2070&auto=format&fit=crop",
      category: "Desarrollo Web",
      isOwnerOnly: true,
    },
    {
      title: "Fundamentos de Ciencia de Datos",
      description: "Explora los conceptos básicos de la ciencia de datos y aprende a utilizar herramientas como Python, Pandas y más para análisis de datos.",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop",
      category: "Tecnología",
      isOwnerOnly: false,
      price: 199,
    },
    {
      title: "Gestión de Proyectos Ágiles",
      description: "Domina las metodologías ágiles como Scrum y Kanban para liderar equipos y proyectos de manera eficiente y adaptativa.",
      imageUrl: "https://images.unsplash.com/photo-1572177812156-58036aae439c?q=80&w=2070&auto=format&fit=crop",
      category: "Negocios",
      isOwnerOnly: true,
    },
    {
      title: "Fotografía Digital Profesional",
      description: "Aprende técnicas avanzadas de fotografía digital, desde composición hasta edición, para crear imágenes impactantes.",
      imageUrl: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?q=80&w=2070&auto=format&fit=crop",
      category: "Arte",
      isOwnerOnly: false,
      price: 129,
    },
  ];

  const categories = ["Tecnología", "Marketing", "Diseño", "Finanzas", "Desarrollo Web", "Negocios", "Arte"];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || course.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow pt-24">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="heading-lg mb-4 animate-fade-in">Explora Nuestros Cursos</h1>
            <p className="paragraph-lg text-muted-foreground max-w-2xl animate-slide-up">
              Descubre cursos diseñados para impulsar tu carrera y expandir tus conocimientos, con acceso gratuito para dueños.
            </p>
          </div>
        </div>
        
        {/* Search and Filter */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="rounded-lg bg-white shadow-sm border p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-grow relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
                <Input 
                  placeholder="Buscar cursos..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-muted-foreground" />
                <Select 
                  value={categoryFilter} 
                  onValueChange={setCategoryFilter}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las categorías</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
        
        {/* Course Grid */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCourses.map((course, index) => (
                <div 
                  key={index} 
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <CourseCard {...course} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <h3 className="text-xl font-semibold mb-2">No se encontraron cursos</h3>
              <p className="text-muted-foreground mb-6">Intenta con otros términos de búsqueda o filtros.</p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter("all");
                }}
              >
                Restablecer Filtros
              </Button>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Courses;
