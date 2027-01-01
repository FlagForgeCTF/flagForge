'use client';

import Masthead from "@/components/Masthead";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Loading from '@/components/loading';

// Type definitions for dashboard stats
interface DashboardStats {
  totalChallenges: number;
  activeChallenges: number;
  totalBadgeTemplates: number;
  activeBadgeTemplates: number;
  totalUsers: number;
  recentActivity: number;
  newUsersThisWeek: number;
  topCategories: Array<{ _id: string; count: number }>;
  totalArchivedChallenges: number;
  lastUpdated: string;
}

const ADMIN_PAGES = [
  { title: "Upload a challenge", description: "Add a challenge with hints, a time limit and a file or link.", href: "/roles/developers/admins/uploads" },
  { title: "Manage challenges", description: "Edit or delete published challenges.", href: "/roles/developers/admins/manage-challenges" },
  { title: "Learning paths", description: "Group challenges into an ordered track.", href: "/roles/developers/admins/paths" },
  { title: "Event results", description: "Publish standings and winners from a CTF.", href: "/roles/developers/admins/event-scoreboards" },
  { title: "Assign badges", description: "Give a special badge to a player.", href: "/roles/developers/admins/badges" },
  { title: "Badge templates", description: "Create and edit the badges you can assign.", href: "/roles/developers/admins/badge-templates" },
  { title: "Event archive", description: "Keep challenges from past CTFs available.", href: "/roles/developers/admins/archives" },
  { title: "Add a resource", description: "Share a tool, writeup or article.", href: "/resources/upload" },
];

const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState<boolean>(true);
  const [statsFailed, setStatsFailed] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalChallenges: 0,
    activeChallenges: 0,
    totalBadgeTemplates: 0,
    activeBadgeTemplates: 0,
    totalUsers: 0,
    recentActivity: 0,
    newUsersThisWeek: 0,
    topCategories: [],
    totalArchivedChallenges: 0,
    lastUpdated: ''
  });

  const { data: session, status } = useSession();
  const router = useRouter();

  // Authentication and admin check
  useEffect(() => {
    const checkAuthAndAdmin = async () => {
      if (status === 'loading') return;
      
      if (!session?.user) {
        router.push('/roles/developers/admins/auth');
        return;
      }

      try {
        setAdminCheckLoading(true);
        console.log('Checking admin status for dashboard:', session.user.email);
        
        const response = await fetch('/api/auth/check-admin', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-cache'
        });
        
        const data = await response.json();
        console.log('Admin check response in dashboard:', response.status, data);
        
        if (response.ok && data.isAdmin) {
          console.log('Admin access verified for dashboard');
          setIsAuthenticated(true);
        } else {
          console.log('Admin access denied for dashboard:', data.message);
          router.push('/roles/developers/admins/auth');
          return;
        }
      } catch (error) {
        console.error('Error checking admin status in dashboard:', error);
        router.push('/roles/developers/admins/auth');
        return;
      } finally {
        setAdminCheckLoading(false);
        setLoading(false);
      }
    };

    checkAuthAndAdmin();
  }, [session, status, router]);

  // Fetch dashboard stats
  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardStats();
    }
  }, [isAuthenticated]);

  const fetchDashboardStats = async () => {
    try {
      console.log('Fetching dashboard stats...');
      const response = await fetch('/api/admin/dashboard-stats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-cache'
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch stats: ${response.status}`);
      }

      const data = await response.json();
      console.log('Dashboard stats received:', data);

      if (data.success && data.stats) {
        setStats(data.stats);
        setStatsFailed(false);
      } else {
        console.error('Invalid stats response:', data);
        setStatsFailed(true);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setStatsFailed(true);
    }
  };

  const handleLogout = async (): Promise<void> => {
    const { signOut } = await import('next-auth/react');
    await signOut({ redirect: false });
    router.push('/roles/developers/admins/auth');
  };

  // Show loading while checking session or admin status
  if (status === 'loading' || loading || adminCheckLoading) {
    return <Loading />;
  }

  // If not authenticated, don't render anything (redirect will happen)
  if (!isAuthenticated || !session?.user) {
    return null;
  }

  return (
    <>
    <Masthead>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">Admin</h1>
          {stats.lastUpdated && (
            <p className="mt-2 text-gray-600 dark:text-gray-300">Numbers from {new Date(stats.lastUpdated).toLocaleString()}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={fetchDashboardStats} className="btn-quiet">
            Refresh numbers
          </button>
          <button onClick={handleLogout} className="btn-quiet">
            Sign out
          </button>
        </div>
      </div>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      {statsFailed && (
        <p role="alert" className="mt-6 rounded-md bg-red-100 p-4 text-red-950 dark:bg-red-950 dark:text-red-50">
          The numbers didn&apos;t load, so the ones below may be out of date or zero. Try refreshing them.
        </p>
      )}

      <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
        {[
          ["Active challenges", `${stats.activeChallenges} of ${stats.totalChallenges}`],
          ["Archived challenges", stats.totalArchivedChallenges],
          ["Active badge templates", `${stats.activeBadgeTemplates} of ${stats.totalBadgeTemplates}`],
          ["Players", stats.totalUsers],
          ["New players this week", stats.newUsersThisWeek],
          ["Solves in the last 24 hours", stats.recentActivity],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-gray-600 dark:text-gray-300">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-[2fr_1fr]">
        <ul className="grid content-start gap-3 sm:grid-cols-2">
          {ADMIN_PAGES.map((page) => (
            <li key={page.href}>
              <Link href={page.href} className="panel block h-full p-5">
                <h2 className="text-lg font-semibold">{page.title}</h2>
                <p className="mt-1 text-gray-600 dark:text-gray-300">{page.description}</p>
              </Link>
            </li>
          ))}
        </ul>
        {stats.topCategories.length > 0 && (
          <section>
            <h2 className="text-xl font-bold">Largest categories</h2>
            <ul className="mt-3 space-y-2">
              {stats.topCategories.slice(0, 3).map((category) => (
                <li key={category._id} className="flex justify-between gap-4">
                  <span>{category._id}</span>
                  <span className="tabular-nums">{category.count} challenges</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Link href="/problems" className="link justify-self-start py-2">
          See the public challenge list
        </Link>
      </div>
    </div>
    </>
  );
};

export default AdminDashboard;
