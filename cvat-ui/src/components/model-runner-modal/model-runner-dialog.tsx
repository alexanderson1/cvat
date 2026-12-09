// Copyright (C) 2020-2022 Intel Corporation
// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import './styles.scss';
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import Modal from 'antd/lib/modal';
import notification from 'antd/lib/notification';
import Text from 'antd/lib/typography/Text';

import { ThunkDispatch } from 'utils/redux';
import { modelsActions, startInferenceAsync } from 'actions/models-actions';
import { makeBulkOperationAsync } from 'actions/bulk-actions';
import CVATLoadingSpinner from 'components/common/loading-spinner';
import { CombinedState } from 'reducers';
import MLModel from 'cvat-core/src/ml-model';
import { getCore, Task } from 'cvat-core-wrapper';
import DetectorRunner from './detector-runner';

const core = getCore();

interface StateToProps {
    visible: boolean;
    tasks: Task[];
    detectors: MLModel[];
    reid: MLModel[];
}

interface DispatchToProps {
    runInference(tasks: Task[], model: MLModel, body: object): void;
    closeDialog(): void;
}

function mapStateToProps(state: CombinedState): StateToProps {
    const { models } = state;
    const { detectors, reid } = models;

    return {
        visible: models.modelRunnerIsVisible,
        tasks: models.modelRunnerTasks,
        reid,
        detectors,
    };
}

function mapDispatchToProps(dispatch: ThunkDispatch): DispatchToProps {
    return {
        runInference(tasks: Task[], model: MLModel, body: object) {
            dispatch(makeBulkOperationAsync(
                tasks,
                async (task) => {
                    await dispatch(startInferenceAsync(task.id, model, body));
                },
                (task, idx, total) => `Starting automatic annotation for task #${task.id} (${idx + 1}/${total})`,
            ));
        },
        closeDialog() {
            dispatch(modelsActions.closeRunModelDialog());
        },
    };
}

function ModelRunnerDialog(props: StateToProps & DispatchToProps): JSX.Element {
    const {
        reid, detectors, tasks, visible, runInference, closeDialog,
    } = props;

    const models = [...reid, ...detectors];
    // The label mapping is set up with the labels of the first task.
    // The server matches the mapped labels by name in each task.
    const [taskInstance, setTaskInstance] = useState<Task | null>(null);

    useEffect(() => {
        setTaskInstance(null);
        if (tasks.length) {
            core.tasks.get({ id: tasks[0].id }).then(([_task]: Task[]) => {
                if (_task) {
                    setTaskInstance(_task);
                }
            }).catch((error: any) => {
                notification.error({ message: 'Could not get task details', description: error.toString() });
            });
        }
    }, [visible, tasks]);

    return (
        <Modal
            destroyOnClose
            open={visible}
            footer={[]}
            onCancel={(): void => closeDialog()}
            maskClosable
            title={tasks.length > 1 ? `Automatic annotation of ${tasks.length} tasks` : 'Automatic annotation'}
        >
            { taskInstance && tasks.length > 1 && (
                <Text type='secondary' className='cvat-model-runner-bulk-note'>
                    {`The labels are mapped using task #${taskInstance.id}. ` +
                    'The other tasks must have labels with the same names.'}
                </Text>
            )}
            { taskInstance ? (
                <DetectorRunner
                    withCleanup
                    models={models}
                    labels={taskInstance.labels}
                    dimension={taskInstance.dimension}
                    runInference={(...args) => {
                        closeDialog();
                        runInference(tasks, ...args);
                    }}
                />
            ) : <CVATLoadingSpinner /> }
        </Modal>
    );
}

export default connect(mapStateToProps, mapDispatchToProps)(ModelRunnerDialog);
