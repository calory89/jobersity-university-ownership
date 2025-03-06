
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Unlock } from "lucide-react";

interface FeaturedCourseProps {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  isOwnerOnly: boolean;
  price?: number;
  instructor: string;
}

const FeaturedCourse = ({
  title,
  description,
  imageUrl,
  category,
  isOwnerOnly,
  price,
  instructor,
}: FeaturedCourseProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
      <div className="order-2 md:order-1 animate-slide-up">
        <Badge variant="secondary" className="mb-4 font-medium">
          {category}
        </Badge>
        {isOwnerOnly ? (
          <Badge className="badge-owner font-medium ml-2 flex items-center gap-1 inline-flex">
            <Unlock size={12} /> Acceso de Dueño
          </Badge>
        ) : (
          <Badge className="badge-premium font-medium ml-2 flex items-center gap-1 inline-flex">
            <Lock size={12} /> Premium
          </Badge>
        )}
        <h2 className="heading-lg mb-3 mt-2">{title}</h2>
        <p className="paragraph-lg text-muted-foreground mb-6">{description}</p>
        <p className="mb-6 font-medium">Instructor: {instructor}</p>
        
        {isOwnerOnly ? (
          <Button size="lg" className="btn-shine">Empezar Curso</Button>
        ) : (
          <div className="flex items-center gap-4">
            <span className="text-2xl font-bold">${price}</span>
            <Button size="lg" className="btn-shine">Comprar Curso</Button>
          </div>
        )}
      </div>
      
      <div className="order-1 md:order-2 animate-scale-in">
        <div className="relative overflow-hidden rounded-lg aspect-video">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          />
        </div>
      </div>
    </div>
  );
};

export default FeaturedCourse;
