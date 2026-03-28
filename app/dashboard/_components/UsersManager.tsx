"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Users, Shield, ShieldOff, User, Clock } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export function UsersManager() {
  const users = useQuery(api.userRoles.listAllUsers);
  const assignRole = useMutation(api.userRoles.assignRole);
  const removeRole = useMutation(api.userRoles.removeRole);

  const handleMakeAdmin = async (userId: Id<"users">) => {
    try {
      await assignRole({ userId, role: "admin" });
      toast.success("Admin-rol toegewezen");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Fout bij toewijzen";
      toast.error(message);
    }
  };

  const handleRemoveRole = async (userId: Id<"users">) => {
    try {
      await removeRole({ userId });
      toast.success("Rol verwijderd");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Fout bij verwijderen";
      toast.error(message);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Gebruikers</CardTitle>
            <CardDescription>
              Beheer alle geregistreerde gebruikers en hun rollen.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!users ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nog geen gebruikers geregistreerd</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary */}
            <div className="flex items-center gap-4 pb-4 border-b border-border text-sm text-muted-foreground">
              <span>{users.length} gebruiker{users.length !== 1 ? "s" : ""}</span>
              <span>·</span>
              <span>{users.filter((u) => u.role === "admin").length} admin{users.filter((u) => u.role === "admin").length !== 1 ? "s" : ""}</span>
            </div>

            {/* User list */}
            {users.map((user) => (
              <div
                key={user._id}
                className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border bg-background hover:border-primary/20 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    user.role === "admin"
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {user.role === "admin" ? (
                      <Shield className="h-4 w-4" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {user.name || user.email || "Onbekend"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {user.email && <span className="truncate">{user.email}</span>}
                      <span className="flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3" />
                        {formatDate(user._creationTime)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {user.role === "admin" ? (
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                        Admin
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => handleRemoveRole(user._id)}
                      >
                        <ShieldOff className="h-3.5 w-3.5 mr-1" />
                        Verwijder
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => handleMakeAdmin(user._id)}
                    >
                      <Shield className="h-3.5 w-3.5 mr-1" />
                      Maak admin
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
