"use client";

import { useEffect, useState } from "react";
import { getProfile } from "../../profile/[username]/api/profile.api";

export function useIsLoggedIn(): boolean | undefined {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    let active = true;

    getProfile()
      .then(() => {
        if (active) setIsLoggedIn(true);
      })
      .catch(() => {
        if (active) setIsLoggedIn(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return isLoggedIn;
}
