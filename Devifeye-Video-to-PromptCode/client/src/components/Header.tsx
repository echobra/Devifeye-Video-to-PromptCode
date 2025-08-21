import { Button } from "@/components/ui/button";
import { Video } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Video className="h-8 w-8 text-primary" />
            <h1 className="ml-2 text-xl font-bold">VideoToCode</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="link" className="text-sm text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
              Documentation
            </Button>
            <Button variant="link" className="text-sm text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
              Sign In
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-md text-sm font-medium transition">
              Get Started
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
