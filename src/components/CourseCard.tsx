
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Unlock } from "lucide-react";

interface CourseCardProps {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  isOwnerOnly: boolean;
  price?: number;
}

const CourseCard = ({
  title,
  description,
  imageUrl,
  category,
  isOwnerOnly,
  price,
}: CourseCardProps) => {
  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg group h-full flex flex-col">
      <div className="relative h-48 overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 z-10">
          <Badge variant="secondary" className="font-medium">
            {category}
          </Badge>
        </div>
        <div className="absolute top-3 right-3 z-10">
          {isOwnerOnly ? (
            <Badge className="badge-owner font-medium flex items-center gap-1">
              <Unlock size={12} /> Acceso de Dueño
            </Badge>
          ) : (
            <Badge className="badge-premium font-medium flex items-center gap-1">
              <Lock size={12} /> Premium
            </Badge>
          )}
        </div>
      </div>
      
      <CardContent className="p-5 flex-grow">
        <h3 className="font-semibold text-xl mb-2 line-clamp-1">{title}</h3>
        <p className="text-muted-foreground text-sm line-clamp-3">{description}</p>
      </CardContent>
      
      <CardFooter className="p-5 pt-0 mt-auto">
        {isOwnerOnly ? (
          <Button className="w-full btn-shine">Empezar Curso</Button>
        ) : (
          <div className="w-full flex items-center justify-between">
            <span className="font-bold">${price}</span>
            <Button variant="outline" className="hover:border-primary hover:text-primary">
              Comprar Curso
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default CourseCard;
