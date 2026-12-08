import { useState } from "react";
import type { Team } from "../types";
import { ShirtIcon } from "./ShirtIcon";

interface ShirtVisualProps {
  imageUrl?: string | null;
  team?: Pick<Team, "name" | "primaryColor" | "secondaryColor"> | null;
  alt: string;
  size?: "sm" | "md" | "lg";
}

/** Shows the shirt photo if there is one (and it loads), otherwise a drawing in team colors. */
export function ShirtVisual({ imageUrl, team, alt, size = "md" }: ShirtVisualProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  return (
    <div className={`shirt-visual shirt-visual-${size}`}>
      {showImage && imageUrl ? (
        <img src={imageUrl} alt={alt} loading="lazy" onError={() => setFailedUrl(imageUrl)} />
      ) : (
        <ShirtIcon
          className="shirt-icon"
          primary={team?.primaryColor}
          secondary={team?.secondaryColor}
          label={alt}
        />
      )}
    </div>
  );
}
