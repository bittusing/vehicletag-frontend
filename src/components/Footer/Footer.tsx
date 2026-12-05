export default function Footer() {
  return (
    <footer className="flex w-full flex-col sm:flex-row items-center justify-center sm:items-center sm:justify-between border-b border-stroke bg-white p-4 dark:border-stroke-dark dark:bg-gray-dark sm:text-sm text-xs gap-2">
      <span className="text-center">VEHICLETAG Admin Panel</span>
      <span>
        All rights reserved © VEHICLETAG {new Date().getFullYear()}
      </span>
    </footer>
  );
}
