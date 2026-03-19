import { supabase } from '../lib/supabaseClient'

export const commentService = {
  async getByVideoId(videoId) {
    const { data, error } = await supabase
      .from('comments')
      .select('*, profiles(username, avatar_url)')
      .eq('video_id', videoId)
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async add({ user_id, video_id, content }) {
    const { data, error } = await supabase
      .from('comments')
      .insert([{ user_id, video_id, content }])
      .select('*, profiles(username, avatar_url)')
    return { data, error }
  },

  async delete(id) {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id)
    return { error }
  },
}

export const likeService = {
  async getLikeCount(videoId) {
    const { count, error } = await supabase
      .from('likes')
      .select('*', { count: 'exact', head: true })
      .eq('video_id', videoId)
    return { count, error }
  },

  async hasUserLiked(userId, videoId) {
    const { data } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', userId)
      .eq('video_id', videoId)
      .single()
    return !!data
  },

  async toggle(userId, videoId) {
    const liked = await likeService.hasUserLiked(userId, videoId)
    if (liked) {
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', userId)
        .eq('video_id', videoId)
      return false
    } else {
      await supabase
        .from('likes')
        .insert([{ user_id: userId, video_id: videoId }])
      return true
    }
  },
}

export const historyService = {
  async add(userId, videoId) {
    const { error } = await supabase
      .from('watch_history')
      .insert([{ user_id: userId, video_id: videoId }])
    return { error }
  },

  async getByUser(userId) {
    const { data, error } = await supabase
      .from('watch_history')
      .select('*, videos(id, title, thumbnail_url, duration, views, category)')
      .eq('user_id', userId)
      .order('watched_at', { ascending: false })
      .limit(50)
    return { data, error }
  },
}
