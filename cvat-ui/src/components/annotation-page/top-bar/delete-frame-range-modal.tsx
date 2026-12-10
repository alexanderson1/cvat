// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import React, { useEffect, useState } from 'react';
import Modal from 'antd/lib/modal';
import Text from 'antd/lib/typography/Text';
import InputNumber from 'antd/lib/input-number';
import Button from 'antd/lib/button';
import Space from 'antd/lib/space';

interface Props {
    open: boolean;
    startFrame: number;
    stopFrame: number;
    frameNumber: number;
    onClose(): void;
    onDelete(from: number, to: number): void;
}

function DeleteFrameRangeModal(props: Props): JSX.Element {
    const {
        open, startFrame, stopFrame, frameNumber, onClose, onDelete,
    } = props;
    const [from, setFrom] = useState<number | null>(frameNumber);
    const [to, setTo] = useState<number | null>(frameNumber);

    useEffect(() => {
        if (open) {
            setFrom(frameNumber);
            setTo(frameNumber);
        }
    }, [open]);

    const rangeIsValid = from !== null && to !== null && from <= to;

    return (
        <Modal
            destroyOnClose
            open={open}
            title='Delete a range of frames'
            className='cvat-modal-delete-frame-range'
            okText='Delete'
            okButtonProps={{ danger: true, disabled: !rangeIsValid }}
            onCancel={onClose}
            onOk={() => {
                if (rangeIsValid) {
                    onClose();
                    onDelete(from, to);
                }
            }}
        >
            <Space direction='vertical'>
                <Text>
                    The frames will not be visible in navigation and exported datasets,
                    but they still can be restored with all the annotations.
                </Text>
                <Space wrap>
                    <Text>From:</Text>
                    <InputNumber
                        className='cvat-delete-frame-range-from'
                        min={startFrame}
                        max={stopFrame}
                        precision={0}
                        value={from}
                        onChange={(value: number | null) => setFrom(value)}
                    />
                    <Text>To:</Text>
                    <InputNumber
                        className='cvat-delete-frame-range-to'
                        min={startFrame}
                        max={stopFrame}
                        precision={0}
                        value={to}
                        onChange={(value: number | null) => setTo(value)}
                    />
                    <Button className='cvat-delete-frame-range-last-frame' onClick={() => setTo(stopFrame)}>
                        Last frame
                    </Button>
                </Space>
                {from !== null && to !== null && from > to && (
                    <Text type='danger'>&quot;From&quot; must not be greater than &quot;To&quot;</Text>
                )}
            </Space>
        </Modal>
    );
}

export default React.memo(DeleteFrameRangeModal);
