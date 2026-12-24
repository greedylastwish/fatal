/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import ErrorBoundary from "@components/ErrorBoundary";
import { classNameFactory } from "@utils/css";
import { classes } from "@utils/misc";
import { RenderModalProps } from "@vencord/discord-types";
import { findCssClassesLazy } from "@webpack";
import { Modal, openModal, Timestamp } from "@webpack/common";

import { parseEditContent } from ".";

const CodeContainerClasses = findCssClassesLazy("markup", "codeContainer");
const MiscClasses = findCssClassesLazy("messageContent", "markupRtl");

const cl = classNameFactory("vc-ml-modal-");

export function openHistoryModal(message: any) {
    openModal(props =>
        <ErrorBoundary>
            <HistoryModal
                modalProps={props}
                message={message}
            />
        </ErrorBoundary>
    );
}

export function HistoryModal({ modalProps, message }: { modalProps: RenderModalProps; message: any; }) {
    const timestamps = [message.firstEditTimestamp, ...message.editHistory.map(m => m.timestamp)];
    const contents = [...message.editHistory.map(m => m.content), message.content];

    return (
        <Modal
            {...modalProps}
            size="lg"
            title="Message Edit History"
        >
            <div className="lunar-history">
                {message.firstEditTimestamp.getTime() !== message.timestamp.getTime() && (
                    <div className="lunar-history-item">
                        <div className="lunar-history-label">Original · not saved, because it was edited before Fatal saw it</div>
                    </div>
                )}

                {timestamps.map((timestamp, index) => (
                    <div key={index} className="lunar-history-item">
                        <div className="lunar-history-label">
                            {index === contents.length - 1 ? "Latest" : `Version ${index + 1}`} · <Timestamp className={cl("timestamp")} timestamp={timestamp} isInline={false} />
                        </div>
                        <div className={classes(CodeContainerClasses.markup, MiscClasses.messageContent)}>
                            {parseEditContent(contents[index], message)}
                        </div>
                    </div>
                ))}
            </div>
        </Modal>
    );
}
