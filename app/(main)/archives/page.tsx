'use client';

import Masthead from "@/components/Masthead";
import React, { useState, useEffect } from 'react';
import Loading from '@/components/loading';

interface ArchivedChallenge {
  _id: string;
  title: string;
  description: string;
  challengeLink?: string;
  challengeFile?: string;
  challengeType: 'link' | 'file';
  eventName: string;
  eventDate: string;
  category?: string;
  difficulty?: string;
  solveCount?: number;
}

const ArchivesPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [challenges, setChallenges] = useState<ArchivedChallenge[]>([]);
  const [filteredChallenges, setFilteredChallenges] = useState<ArchivedChallenge[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchChallenges();
  }, []);

  useEffect(() => {
    filterChallenges();
  }, [challenges, searchTerm, selectedCategory, selectedDifficulty]);

  const fetchChallenges = async () => {
    try {
      const response = await fetch('/api/archives?limit=100', {
        cache: 'no-cache'
      });
      
      if (response.ok) {
        const data = await response.json();
        const challengeData = data.data || [];
        setChallenges(challengeData);
        
        // Extract unique categories
        const uniqueCategories = Array.from(
          new Set(challengeData.map((c: ArchivedChallenge) => c.category).filter(Boolean))
        ) as string[];
        setCategories(uniqueCategories);
      } else {
        setFailed(true);
      }
    } catch (error) {
      console.error('Error fetching archived challenges:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const filterChallenges = () => {
    let filtered = challenges;

    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'All') {
      filtered = filtered.filter((c) => c.category === selectedCategory);
    }

    if (selectedDifficulty !== 'All') {
      filtered = filtered.filter((c) => c.difficulty === selectedDifficulty);
    }

    setFilteredChallenges(filtered);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <>
    <Masthead cat>
      <h1 className="title">Past event challenges</h1>
      <p className="mt-3 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
        Challenges from CTFs that have ended, kept here for practice. They don&apos;t add to your score.
      </p>

      <div className="mt-8 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <input
          type="search"
          aria-label="Search challenges"
          placeholder="Search by title or description"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="field"
        />
        <select
          aria-label="Category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="field"
        >
          <option value="All">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          aria-label="Difficulty"
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="field"
        >
          <option value="All">Any difficulty</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
          <option value="Expert">Expert</option>
        </select>
      </div>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <p aria-live="polite" className="mt-3 text-sm text-gray-600 dark:text-gray-300">
        {failed
          ? ""
          : filteredChallenges.length === challenges.length
            ? `${challenges.length} challenges`
            : `${filteredChallenges.length} of ${challenges.length} challenges`}
      </p>

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {filteredChallenges.map((challenge) => (
          <li key={challenge._id} className="panel flex flex-col p-6">
            <h2 className="text-xl font-semibold">{challenge.title}</h2>
            <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-300">
              {[
                challenge.category,
                challenge.difficulty,
                challenge.solveCount !== undefined && `${challenge.solveCount} solves`,
                `${challenge.eventName}, ${new Date(challenge.eventDate).toLocaleDateString("en-US", { year: "numeric", month: "long" })}`,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p className="mt-3 line-clamp-3 flex-1 break-words">{challenge.description}</p>
            <a
              href={challenge.challengeType === "link" ? challenge.challengeLink : challenge.challengeFile}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-quiet mt-5 self-start"
            >
              {challenge.challengeType === "link" ? "Open challenge" : "Download file"}
              <span className="sr-only">: {challenge.title}</span>
            </a>
          </li>
        ))}
      </ul>

      {filteredChallenges.length === 0 && (
        <p>
          {failed
            ? "The archive didn't load. Refresh the page to try again."
            : challenges.length > 0
              ? "Nothing matches. Try a shorter search or another category."
              : "No event challenges have been archived yet."}
        </p>
      )}
    </div>
    </>
  );
};

export default ArchivesPage;
