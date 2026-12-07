import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersQuery, adminApi } from "../../api/admin";
import { errorMessage } from "../../api/client";
import type { User } from "../../api/types";
import { useAuth } from "../../context/AuthContext";
import { Search } from "lucide-react";
import { toast } from "sonner";
export function AdminUserTable({
  search,
  onSearch,
}: {
  search: string;
  onSearch: (v: string) => void;
}) {
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);
  useEffect(() => {
    if (searchInput === search) return;
    const timer = setTimeout(() => {
      onSearch(searchInput);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput, search, onSearch]);
  const { data = [], isPending } = useQuery({
    ...usersQuery(search),
    placeholderData: keepPreviousData,
  });
  const { user: current } = useAuth();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      id,
      changes,
    }: {
      id: number;
      changes: Partial<Pick<User, "is_active" | "role">>;
    }) => adminApi.updateUser(id, changes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("User access updated.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <div className="admin-users">
      <div className="search-field">
        <Search size={16} />
        <label htmlFor="user-search" className="sr-only">
          Search users
        </label>
        <input
          id="user-search"
          placeholder="Search names or emails…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-describedby="users-help"
        />
      </div>
      <p id="users-help" className="tiny-note">
        Manage account access. You cannot change your own permissions.
      </p>
      {isPending && !data.length ? (
        <div className="empty-list">
          <p>Loading users…</p>
        </div>
      ) : (
        data.map((user) => (
          <article className="user-row" key={user.id}>
            <div>
              <span className="avatar">
                {user.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <h3>
                  {user.name}
                  {user.id === current?.id && <span className="category-tag">You</span>}
                </h3>
                <p>{user.email}</p>
              </div>
            </div>
            <div className="user-actions">
              <label className="sr-only" htmlFor={`role-${user.id}`}>
                Role for {user.name}
              </label>
              <select
                id={`role-${user.id}`}
                aria-describedby="users-help"
                value={user.role}
                disabled={user.id === current?.id || mutation.isPending}
                onChange={(e) =>
                  mutation.mutate({
                    id: user.id,
                    changes: { role: e.target.value === "admin" ? "admin" : "user" },
                  })
                }
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <button
                type="button"
                className={`status-toggle ${user.is_active ? "is-active" : ""}`}
                disabled={user.id === current?.id || mutation.isPending}
                onClick={() =>
                  mutation.mutate({ id: user.id, changes: { is_active: !user.is_active } })
                }
              >
                <span className="status-dot" />
                {user.is_active ? "Active" : "Suspended"}
              </button>
            </div>
          </article>
        ))
      )}
      {!isPending && !data.length && (
        <div className="empty-list">
          <h3>No users match your search.</h3>
        </div>
      )}
    </div>
  );
}
