import Link from "next/link";
import TiltCard from "@/components/motion/tilt-card";

interface ArticleCardProps {
  title: string;
  category: string;
  imageUrl: string;
  readTime: string;
  slug: string;
  byLabel?: string;
}

export default function ArticleCard({
  title,
  category,
  imageUrl,
  readTime,
  slug,
  byLabel = "Par",
}: ArticleCardProps) {
  return (
    <TiltCard>
      <Link
        href={`/articles/${slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-800 bg-[#1A1A1A] transition-all hover:border-[#E84818]"
      >
        <div className="relative h-56 w-full overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-4 top-4 rounded-full bg-[#F2A007] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
            {category}
          </span>
        </div>

        <div className="flex flex-grow flex-col p-6">
          <h3 className="mb-3 line-clamp-2 text-xl font-bold leading-tight text-white transition-colors group-hover:text-[#E84818]">
            {title}
          </h3>
          <div className="mt-auto flex items-center justify-between border-t border-gray-800 pt-4 text-sm text-gray-400">
            <span>{byLabel} VoixAfrica+</span>
            <span>{readTime} min</span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
