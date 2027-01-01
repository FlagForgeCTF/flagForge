import React from "react";
import { Resource } from "@/models/Resource";

const ResourceCard = ({ resource }: { resource: Resource }) => (
  <li>
    <a href={resource.resourceLink} target="_blank" rel="noopener noreferrer nofollow" className="link text-lg">
      {resource.title}
    </a>
    <p className="mt-1 line-clamp-3 text-gray-700 dark:text-gray-200">{resource.description}</p>
  </li>
);

export default ResourceCard;
