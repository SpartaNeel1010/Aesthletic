import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SaleStrip from '../components/SaleStrip';
import CollectionsStrip from '../components/CollectionsStrip';

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <SaleStrip />
      <Header />
      <CollectionsStrip />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;

