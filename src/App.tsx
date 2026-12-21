import {Account88Provider} from './contexts/Account88Context';
import ListenerHub from './pages/ListenerHub';
import Sweepstakes from './pages/Sweepstakes';
import SweepstakePage, { PromotionAlias } from './pages/SweepstakePage';
import { SweepstakesProvider } from './services/sweepstakes/context';
import type { InitialSweepstakes } from './services/sweepstakes/bootstrap';
import { ProgrammingProvider } from "@/services/programming/ProgrammingProvider";
import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import Index from "./pages/Index";
import NossaRadio from "./pages/NossaRadio";
import Programacao from "./pages/Programacao";
import Anuncie from "./pages/Anuncie";
import Ouvir from "./pages/Ouvir";
import Assistir from "./pages/Assistir";
import Privacidade from "./pages/Privacidade";
import NotFound from "./pages/NotFound";
import FloatingWhatsAppButton from "./components/FloatingWhatsAppButton";
import { AudioPlayerProvider } from "./contexts/AudioPlayerContext";
import Equipe from "./pages/Equipe";
import AnalyticsRouteTracker from "./services/analytics/AnalyticsRouteTracker";
import AnalyticsErrorTracker from "./services/analytics/AnalyticsErrorTracker";
import ScrollToTop from "./components/ScrollToTop";
import { Analytics } from "@vercel/analytics/react";
import { filterVercelAnalytics } from "./services/analytics/vercel-consent";
import Feed from "./pages/Feed";
import PollParticipation from "./pages/PollParticipation";
import ListenerAccount from "./pages/ListenerAccount";
import FeedPostPage, { type FeedPostDocument } from "./pages/FeedPost";
import Debates from "./pages/Debates";
import Contents from "./pages/Contents";
import { FeedProvider } from "./services/feed/feed-data";
import AppErrorBoundary from "./components/AppErrorBoundary";

interface AppContentProps {
  helmetContext?: Record<string, unknown>;
  initialFeedPosts?: Record<string, FeedPostDocument>;
  initialSweepstakes?: InitialSweepstakes;
}

export const AppContent = ({ helmetContext, initialFeedPosts, initialSweepstakes }: AppContentProps) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <Account88Provider><QueryClientProvider client={queryClient}>
      <HelmetProvider context={helmetContext}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AudioPlayerProvider>
          <AppErrorBoundary><ProgrammingProvider>
            <ScrollToTop />
            <AnalyticsRouteTracker />
            <AnalyticsErrorTracker />
            <FeedProvider initialPosts={initialFeedPosts}>
            <SweepstakesProvider initial={initialSweepstakes}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Index />} />
                <Route path="/nossa-radio" element={<NossaRadio />} />
                <Route path="/equipe" element={<Equipe />} />
                <Route path="/programacao" element={<Programacao />} />
                <Route path="/enquetes/:slug" element={<PollParticipation />} />
                <Route path="/anuncie" element={<Anuncie />} />
                <Route path="/ouvir" element={<Ouvir />} />
                <Route path="/assistir" element={<Assistir />} />
                <Route path="/privacidade" element={<Privacidade />} />
                <Route path="/sorteios" element={<Sweepstakes />} />
                <Route path="/promocoes" element={<Navigate replace to="/sorteios" />} />
                <Route path="/promocoes/:slug" element={<PromotionAlias />} />
                <Route path="/minha-conta/sso-callback" element={<ListenerAccount />} />
                <Route path="/area-do-ouvinte" element={<ListenerHub />} />
                <Route path="/minhas-inscricoes" element={<Navigate replace to="/area-do-ouvinte?section=entries" />} />
                <Route path="/minha-conta" element={<ListenerAccount />} />
                <Route path="/feed" element={<Feed />} />
                <Route path="/debates" element={<Debates />} />
                <Route path="/conteudos" element={<Contents />} />
                <Route path="/feed/pagina/:page" element={<Feed />} />
                <Route path="/feed/:slug" element={<FeedPostPage />} />
                <Route path="/:sweepstakePath" element={<SweepstakePage />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            </SweepstakesProvider>
            </FeedProvider>
            <Analytics beforeSend={filterVercelAnalytics} />
            <FloatingWhatsAppButton />
          </ProgrammingProvider></AppErrorBoundary>
          </AudioPlayerProvider>
        </TooltipProvider>
      </HelmetProvider>
    </QueryClientProvider></Account88Provider>
  );
};

const App = ({ initialFeedPosts, initialSweepstakes }: Pick<AppContentProps, "initialFeedPosts" | "initialSweepstakes"> = {}) => (
  <BrowserRouter>
    <AppContent initialFeedPosts={initialFeedPosts} initialSweepstakes={initialSweepstakes} />
  </BrowserRouter>
);

export default App;
