"use client";

import { useState } from "react";
import type {ReactNode} from "react";
import {createPortal} from "react-dom";

type PopupButtoProps ={

    label: string;
    className1: string;
    className2: string;
    className3: string;
    title: string;
    children: ReactNode;
}

export default function PopupButton (
    {
    label, 
    className1,
    className2,
    className3, 
    title, 
    children,
}: PopupButtoProps) {
    const [isOpen, SetisOpen] =useState(false);

    const togglePopup = () => {
    SetisOpen(!isOpen);
    }
    
    return(
        <div>
            <button 
            className = {className1}
            onClick={togglePopup}>
                {label}
            </button>

            {isOpen && 
            createPortal(
                <>
                    <div className= "fixed inset-0 bg-black opacity-50 z-50"> </div>
                    <div className = "fixed inset-x-60 inset-y-50 z-70 "> 
                        <div className = "relative grid text-sm font-bold text-zinc-900 bg-white rounded w-full h-full overflow-hidden flex items-center justify-center">
                            <div
                            className={className2}>
                            {title}
                            </div>
                            <div className="text-lg">
                                この投稿を{label}しますか？
                            </div>
                            <div className="text-sm font-normal text-zinc-500">
                                {children}
                            </div>
                            <button 
                            className="absolute top-[2px] right-[2px] rounded-sm bg-white text-sm text-[#8e1728] px-[6px] border-[2px] hover:border-black"
                            onClick={togglePopup}>
                                ×
                            </button>
                            <div
                            className="flex">
                                <button 
                                className="rounded-sm bg-white text-lg font-bold text-zinc-900 px-[6px] border border-gray-200 hover:border-black shadow-sm"
                                onClick={togglePopup}>
                                    キャンセル
                                </button>

                                <div className="w-10" />

                                <button 
                                className={className3}
                                onClick={togglePopup}>
                                    {label}
                                </button>
                            </div>
                        </div>
                    </div>
                </>,
                document.body
                )
            }
        </div>
    );
};