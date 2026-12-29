import React, { useEffect, useRef, useState } from "react";

const BookingCard = ({ url, open, onClose }) => {
  const dialogRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }

    setLoaded(false);
    if (!dialog.open) dialog.showModal();

    // Stop the page behind the card from scrolling
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // The content fills the dialog, so a click on the dialog itself is outside the card
  const handleClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleClick}
      aria-labelledby="booking-title"
      className="m-auto p-0 w-[calc(100vw-16px)] h-[calc(100vh-16px)] md:w-[90vw] md:h-[85vh] max-w-5xl max-h-none md:max-h-[800px] rounded-3xl overflow-hidden bg-surface text-starlight border border-white/10 backdrop:bg-night/80"
    >
      <div className="flex flex-col w-full h-full">
        <div className="flex justify-between items-center px-6 py-4">
          <h3 id="booking-title" className="font-serif text-3xl">
            Schedule time with me
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="px-2 text-3xl leading-none text-zinc-300 hover:text-accent transition-colors rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            &times;
          </button>
        </div>

        <div className="relative flex-1 min-h-0 bg-white">
          {open && url && (
            <iframe
              src={url}
              title="Schedule time with Ayush on Google Calendar"
              onLoad={() => setLoaded(true)}
              className="w-full h-full border-0"
            />
          )}
          {!(url && loaded) && (
            <p
              role="status"
              className="absolute inset-0 flex justify-center items-center px-6 text-center text-night pointer-events-none"
            >
              {url
                ? "Loading available times..."
                : "Add your Google booking link in src/data/booking.js"}
            </p>
          )}
        </div>

        {url && (
          <p className="px-6 py-3 text-sm text-center text-zinc-400">
            Trouble loading?{" "}
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="text-accent underline underline-offset-4 hover:text-white transition-colors"
            >
              Open in Google Calendar
            </a>
          </p>
        )}
      </div>
    </dialog>
  );
};

export default BookingCard;
