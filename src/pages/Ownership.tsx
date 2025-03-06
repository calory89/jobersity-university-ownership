
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import OwnershipBenefits from "@/components/OwnershipBenefits";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Shield, Users, BookOpen } from "lucide-react";

const Ownership = () => {
  const faqs = [
    {
      question: "¿Qué significa ser dueño de Jobersity?",
      answer: "Ser dueño de Jobersity significa que formas parte de la propiedad colectiva de la universidad. Obtienes acceso gratuito y perpetuo a todos los cursos, además de participar en las decisiones sobre el futuro de la plataforma."
    },
    {
      question: "¿Cómo me convierto en dueño?",
      answer: "Para convertirte en dueño, solo necesitas realizar un pago único que te otorga derechos de propiedad. Una vez completado, tendrás acceso inmediato a todos los beneficios de los dueños."
    },
    {
      question: "¿Hay cuotas o pagos adicionales después de convertirme en dueño?",
      answer: "No, el modelo de propiedad de Jobersity se basa en un pago único. Una vez que eres dueño, no hay cuotas mensuales ni anuales para mantener tus beneficios."
    },
    {
      question: "¿Puedo transferir mi propiedad a otra persona?",
      answer: "Sí, la propiedad es transferible. Puedes vender o regalar tu parte a otra persona siguiendo nuestro proceso de transferencia en la plataforma."
    },
    {
      question: "¿Qué pasa si Jobersity añade nuevos cursos?",
      answer: "Como dueño, tendrás acceso automático a todos los nuevos cursos que se añadan a la plataforma, sin costo adicional."
    },
    {
      question: "¿Puedo cancelar mi propiedad y obtener un reembolso?",
      answer: "La propiedad es una inversión permanente, por lo que no ofrecemos reembolsos. Sin embargo, como se mencionó, puedes transferir tu propiedad a otra persona si así lo deseas."
    },
  ];

  const plans = [
    {
      name: "Plan Básico",
      price: 999,
      description: "Conviértete en dueño de Jobersity y accede a todos los beneficios básicos.",
      features: [
        "Acceso a todos los cursos actuales",
        "Acceso a cursos futuros",
        "Certificaciones gratuitas",
        "Comunidad de dueños"
      ],
      cta: "Seleccionar Plan Básico"
    },
    {
      name: "Plan Premium",
      price: 1499,
      description: "Todo lo que incluye el plan básico más beneficios exclusivos.",
      features: [
        "Acceso a todos los cursos actuales",
        "Acceso a cursos futuros",
        "Certificaciones gratuitas",
        "Comunidad de dueños",
        "Mentoría mensual",
        "Acceso prioritario a eventos",
        "Participación en comité de contenidos"
      ],
      cta: "Seleccionar Plan Premium",
      highlighted: true
    },
    {
      name: "Plan Corporativo",
      price: 4999,
      description: "Ideal para empresas que quieren proporcionar educación a sus empleados.",
      features: [
        "5 cuentas de propiedad",
        "Acceso a todos los cursos actuales y futuros",
        "Certificaciones gratuitas",
        "Comunidad de dueños",
        "Panel de administración",
        "Cursos personalizados",
        "Soporte prioritario"
      ],
      cta: "Contactar para Plan Corporativo"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow pt-24">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-white to-primary/5 py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="heading-xl mb-6 animate-fade-in">Conviértete en Dueño de Jobersity</h1>
              <p className="paragraph-lg text-muted-foreground mb-8 animate-slide-up">
                Un nuevo concepto en educación donde tú formas parte de la universidad, obteniendo acceso ilimitado a todo el conocimiento.
              </p>
              <Button size="lg" className="btn-shine animate-scale-in">
                Convertirse en Dueño Ahora
              </Button>
            </div>
          </div>
        </section>
        
        {/* Benefits Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="heading-lg mb-4">Beneficios de Ser Dueño</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl mx-auto">
                Descubre todas las ventajas que obtendrás al convertirte en dueño de Jobersity.
              </p>
            </div>
            
            <OwnershipBenefits />
          </div>
        </section>
        
        {/* How It Works Section */}
        <section className="py-20 bg-secondary/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="heading-lg mb-4">Cómo Funciona</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl mx-auto">
                El proceso para convertirte en dueño es simple y transparente.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Shield size={32} />,
                  title: "1. Elige tu plan",
                  description: "Selecciona el plan de propiedad que mejor se adapte a tus necesidades y objetivos educativos."
                },
                {
                  icon: <Users size={32} />,
                  title: "2. Únete a la comunidad",
                  description: "Completa el proceso de registro y pago para convertirte oficialmente en dueño de Jobersity."
                },
                {
                  icon: <BookOpen size={32} />,
                  title: "3. Accede a todo el contenido",
                  description: "Disfruta de acceso inmediato a todos los cursos y beneficios exclusivos para dueños."
                }
              ].map((step, index) => (
                <div 
                  key={index} 
                  className="glass-panel p-6 rounded-lg text-center animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <span className="text-primary">{step.icon}</span>
                  </div>
                  <h3 className="font-semibold text-xl mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Pricing Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="heading-lg mb-4">Planes de Propiedad</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl mx-auto">
                Elige el plan que mejor se adapte a tus necesidades y conviértete en dueño hoy mismo.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {plans.map((plan, index) => (
                <div 
                  key={index} 
                  className={`rounded-lg overflow-hidden transition-all animate-scale-in ${
                    plan.highlighted 
                      ? 'ring-2 ring-primary shadow-lg relative' 
                      : 'border shadow-sm'
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {plan.highlighted && (
                    <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-center py-1 text-sm font-medium">
                      Más Popular
                    </div>
                  )}
                  
                  <div className={`p-6 ${plan.highlighted ? 'pt-8' : ''}`}>
                    <h3 className="font-semibold text-xl mb-1">{plan.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
                    <div className="mb-6">
                      <span className="text-3xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground"> pago único</span>
                    </div>
                    
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feature, fIndex) => (
                        <li key={fIndex} className="flex items-start gap-2">
                          <CheckCircle size={18} className="text-primary mt-0.5 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <Button 
                      className={`w-full ${plan.highlighted ? 'btn-shine' : ''}`}
                      variant={plan.highlighted ? 'default' : 'outline'}
                    >
                      {plan.cta}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* FAQ Section */}
        <section className="py-20 bg-secondary/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="heading-lg mb-4">Preguntas Frecuentes</h2>
              <p className="paragraph-lg text-muted-foreground max-w-2xl mx-auto">
                Resolvemos tus dudas sobre convertirte en dueño de Jobersity.
              </p>
            </div>
            
            <div className="max-w-3xl mx-auto">
              <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="payment">Pagos</TabsTrigger>
                  <TabsTrigger value="benefits">Beneficios</TabsTrigger>
                </TabsList>
                
                <TabsContent value="general" className="animate-fade-in">
                  <div className="space-y-4">
                    {faqs.slice(0, 2).map((faq, index) => (
                      <Card key={index}>
                        <CardContent className="p-6">
                          <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                          <p className="text-muted-foreground">{faq.answer}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="payment" className="animate-fade-in">
                  <div className="space-y-4">
                    {faqs.slice(2, 4).map((faq, index) => (
                      <Card key={index}>
                        <CardContent className="p-6">
                          <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                          <p className="text-muted-foreground">{faq.answer}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="benefits" className="animate-fade-in">
                  <div className="space-y-4">
                    {faqs.slice(4, 6).map((faq, index) => (
                      <Card key={index}>
                        <CardContent className="p-6">
                          <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                          <p className="text-muted-foreground">{faq.answer}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Invierte en tu Futuro</h2>
            <p className="text-lg md:text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Únete a miles de personas que ya han transformado su educación convirtiéndose en dueños de Jobersity.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              className="bg-white text-primary hover:bg-white/90"
            >
              Convertirse en Dueño Ahora
            </Button>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Ownership;
