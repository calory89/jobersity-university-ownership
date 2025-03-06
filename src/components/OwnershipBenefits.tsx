
import { CheckCircle } from "lucide-react";

const benefits = [
  {
    title: "Acceso a todos los cursos",
    description: "Obtén acceso ilimitado a todos los cursos disponibles en la plataforma sin costo adicional."
  },
  {
    title: "Certificaciones gratuitas",
    description: "Recibe certificados oficiales de todos los cursos que completes, sin cargos adicionales."
  },
  {
    title: "Voz en decisiones",
    description: "Participa en las decisiones sobre nuevos cursos, características y la dirección de la universidad."
  },
  {
    title: "Eventos exclusivos",
    description: "Acceso a webinars, masterclasses y eventos solo para dueños de Jobersity."
  }
];

const OwnershipBenefits = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {benefits.map((benefit, index) => (
        <div 
          key={index} 
          className="p-6 rounded-lg glass-panel animate-fade-in"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <div className="flex items-start gap-4">
            <div className="mt-1 text-primary">
              <CheckCircle size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-xl mb-2">{benefit.title}</h3>
              <p className="text-muted-foreground">{benefit.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OwnershipBenefits;
