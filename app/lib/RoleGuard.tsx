
"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase";

type RoleGuardProps = {
  allowedRoles: string[];
  children: ReactNode;
};

export default function RoleGuard({
  allowedRoles,
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  const rolesKey = allowedRoles.join(",");

  useEffect(() => {
    const checkRole = async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          console.error("User error:", userError);
          router.replace("/login");
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (error) {
          console.error("Profile error:", error);
          router.replace("/");
          return;
        }

        console.log("User role:", profile?.role);
        console.log("Allowed roles:", rolesKey);

        if (!profile || !rolesKey.split(",").includes(profile.role)) {
          router.replace("/");
          return;
        }

        setAuthorized(true);
      } catch (error) {
        console.error("Role check failed:", error);
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    checkRole();
  }, [rolesKey, router]);

  if (loading) {
    return <p className="p-6">Checking access...</p>;
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
