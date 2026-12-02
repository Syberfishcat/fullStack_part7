import { useState, useEffect } from 'react'
import anecdoteService from '../services/anecdotes'

export const useField = (type) => {
    const [value, setValue] = useState('')
    const reset = () => {
        setValue('')
    }

    const onChange = (event) => {
        setValue(event.target.value)
    }
    
    return {
        type,
        value,
        onChange,
        reset
    }
}

export const useAnecdotes = () => {
    const [anecdotes, setAnecdotes] = useState([])

    useEffect(() => {
        anecdoteService.getAll().then(data => setAnecdotes(data))
    }, [])

    const addAnecdote = async (anecdote) => {
        const saved = await anecdoteService.createNew(anecdote)
        setAnecdotes(prev => prev.concat(saved))
    }

    const deleteAnecdote = async (id) => {
        await anecdoteService.remove(id)
        setAnecdotes(prev => prev.filter(a => a.id !== id))
    }

    return { anecdotes, addAnecdote, deleteAnecdote }
}