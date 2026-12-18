import { Benefits } from "./components/Benefits";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { NowShowing } from "./components/NowShowing";
import { AppDialogs } from "./components/dialogs/AppDialogs";
import { useCinemaApp } from "./hooks/useCinemaApp";
import { useMovies } from "./hooks/useMovies";

export function App() {
  const {
    movies,
    moviesByTitle,
    featuredMovie,
    isLoading,
    error,
    reloadMovies,
  } = useMovies();

  const {
    currentUser,
    pendingMovie,
    dialogState,
    booking,
    bookingStep,
    orderConfirmation,
    setBooking,
    setBookingStep,
    closeDialog,
    startBooking,
    openAuth,
    openAccount,
    openReservations,
    openMovieDetails,
    switchAuthMode,
    completeLogin,
    logout,
    confirmOrder,
  } = useCinemaApp();

  const startBookingByTitle = (movieTitle) =>
    startBooking(moviesByTitle[movieTitle]);

  return (
    <>
      <Header
        currentUser={currentUser}
        onOpenAuth={openAuth}
        onOpenAccount={openAccount}
        onOpenReservations={openReservations}
      />

      <main>
        <Hero
          movie={featuredMovie}
          totalMovies={movies.length}
          onStartBooking={startBookingByTitle}
          onOpenDetails={openMovieDetails}
        />
        <Benefits />
        <NowShowing
          movies={movies}
          isLoading={isLoading}
          error={error}
          onRetry={reloadMovies}
          onOpenDetails={openMovieDetails}
        />
      </main>

      <Footer onOpenReservations={openReservations} />

      <AppDialogs
        dialogState={dialogState}
        moviesByTitle={moviesByTitle}
        currentUser={currentUser}
        pendingMovie={pendingMovie}
        booking={booking}
        bookingStep={bookingStep}
        orderConfirmation={orderConfirmation}
        onClose={closeDialog}
        onOpenAuth={openAuth}
        onStartBooking={startBookingByTitle}
        onSwitchAuthMode={switchAuthMode}
        onCompleteLogin={completeLogin}
        onLogout={logout}
        onUpdateBooking={setBooking}
        onBookingStepChange={setBookingStep}
        onConfirmOrder={confirmOrder}
      />
    </>
  );
}

export default App;
