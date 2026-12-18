// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import { getCore } from 'cvat-core-wrapper';

const core = getCore();

const asyncFetchProjects = async (search: string | null): Promise<{
    values: { value: number; title: string; }[];
    hasMore: boolean;
}> => {
    const projects: { id: number; name: string; }[] = await core.projects.searchNames(search ?? '');

    return {
        values: projects.map((project) => ({
            value: project.id, title: project.name,
        })),
        hasMore: false,
    };
};

export default asyncFetchProjects;
