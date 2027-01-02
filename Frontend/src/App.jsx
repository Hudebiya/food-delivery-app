import { lazy, Suspense } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PageTransition from "./components/PageTransition";
import ProtectedRoute from "./components/ProtectedRoute";

const Home = lazy(() => import("./pages/Home"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const Orders = lazy(() => import("./pages/Orders"));
const OrderStatus = lazy(() => import("./pages/OrderStatus"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Admin = lazy(() => import("./pages/Admin"));

function RouteLoading() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center bg-mist px-4 text-ink/70"
      role="status"
    >
      Loading page...
    </div>
  );
}

function lazyPage(Component) {
  return (
    <Suspense fallback={<RouteLoading />}>
      <PageTransition><Component /></PageTransition>
    </Suspense>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-mist text-ink">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route element={<ProtectedRoute guestOnly />}>
              <Route path="/login" element={lazyPage(Login)} />
              <Route path="/signup" element={lazyPage(Signup)} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={lazyPage(Home)} />
              <Route path="/product/:id" element={lazyPage(ProductDetail)} />
              <Route path="/cart" element={lazyPage(Cart)} />
              <Route path="/checkout" element={lazyPage(Checkout)} />
              <Route path="/order-success" element={lazyPage(OrderSuccess)} />
              <Route path="/orders" element={lazyPage(Orders)} />
              <Route path="/orders/:orderId" element={lazyPage(OrderStatus)} />
              <Route element={<ProtectedRoute adminOnly />}>
                <Route path="/admin" element={lazyPage(Admin)} />
                <Route path="/admin/orders" element={<Navigate to="/admin" replace />} />
              </Route>
            </Route>
            <Route path="*" element={lazyPage(NotFound)} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}