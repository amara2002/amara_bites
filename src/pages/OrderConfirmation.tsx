import { CheckCircle, ChefHat, Package, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const steps = [
  { icon: CheckCircle, label: "Order confirmed", active: true },
  { icon: ChefHat, label: "Preparing", active: false },
  { icon: Package, label: "Ready for pickup", active: false },
  { icon: Truck, label: "Delivered", active: false },
];

const OrderConfirmation = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <CartDrawer />

      <main className="container max-w-lg py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
            <CheckCircle className="h-10 w-10 text-success" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">Order Confirmed! 🎉</h1>
            <p className="text-muted-foreground mt-2">
              Your order #FD-{Math.floor(1000 + Math.random() * 9000)} is being prepared.
            </p>
          </div>

          {/* Status Tracker */}
          <div className="rounded-xl bg-card p-6 card-shadow">
            <h2 className="font-semibold mb-6 text-left">Order Status</h2>
            <div className="flex items-center justify-between">
              {steps.map((step, i) => (
                <div key={step.label} className="flex flex-col items-center gap-2 flex-1">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                      step.active
                        ? "bg-success text-success-foreground"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <step.icon className="h-5 w-5" />
                  </div>
                  <span className={`text-[11px] font-medium ${step.active ? "text-success" : "text-muted-foreground"}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Estimated delivery: 25-35 minutes
          </p>

          <Link to="/">
            <Button variant="outline" className="rounded-xl">
              Back to Home
            </Button>
          </Link>
        </motion.div>
      </main>
    </div>
  );
};

export default OrderConfirmation;
