// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import React from 'react';
import Text from 'antd/lib/typography/Text';

import { JobState, JobsProgress } from 'cvat-core-wrapper';
import './styles.scss';

const displayedStates = [JobState.COMPLETED, JobState.IN_PROGRESS, JobState.REJECTED];

interface Props {
    progress: JobsProgress;
}

export default function JobStatesSummary(props: Readonly<Props>): JSX.Element {
    const { progress } = props;

    return (
        <Text className='cvat-job-states-summary'>
            {displayedStates.map((state) => (
                <Text
                    strong
                    key={state}
                    className={`cvat-job-states-summary-${state.replace(' ', '-')}`}
                >
                    {`• ${progress.jobsByState[state]} ${state} `}
                </Text>
            ))}
        </Text>
    );
}
